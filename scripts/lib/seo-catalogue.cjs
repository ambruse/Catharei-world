const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { parseArgs } = require('node:util');
const { execFileSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const { productPath } = require('../../catalogue-seo');
const { ORIGIN } = require('./seo-quality.cjs');

// Never regenerate a historical report in place, even with no CLI options.
function auditOptions(args) {
  const { values } = parseArgs({ args, options: {
    catalogue: { type: 'string' },
    sitemap: { type: 'string' },
    'output-dir': { type: 'string' }
  } });
  if (values.catalogue !== undefined || values.sitemap !== undefined) {
    if (!values.catalogue || !values.sitemap) throw new Error('Supply both --catalogue products.json and --sitemap sitemap.xml');
  }
  const out = values['output-dir']
    ? path.resolve(values['output-dir'])
    : fs.mkdtempSync(path.join(os.tmpdir(), 'catharei-seo-'));
  if (!fs.existsSync(out)) fs.mkdirSync(out, { recursive: true });
  if (fs.readdirSync(out).length) throw new Error('Use a fresh, empty --output-dir to protect previous reports');
  return { out, catalogue: values.catalogue, sitemap: values.sitemap };
}

// Require a complete public GET /api/products snapshot. Never open the local
// database in this mode, or guess which products should be removed as tests.
function readSnapshot(catalogue, sitemap) {
  const data = fs.readFileSync(catalogue);
  const xml = fs.readFileSync(sitemap);
  const products = JSON.parse(data);
  if (!Array.isArray(products) || !products.length) throw new Error('Expected a nonempty public product array');
  const ids = new Set();
  for (const p of products) {
    if (p?.active !== 1 || !Number.isSafeInteger(p.id) || p.id <= 0 || ids.has(p.id) ||
        typeof p.name !== 'string' || !p.name.trim() || typeof p.category !== 'string' || !p.category.trim()) {
      throw new Error('Invalid active product or duplicate product ID');
    }
    ids.add(p.id);
  }
  // Parse XML, including namespaces and entity escapes, before checking coverage.
  const locations = JSON.parse(execFileSync('python3', ['-c', [
    'import sys, xml.etree.ElementTree as ET, json',
    'root = ET.fromstring(sys.stdin.buffer.read())',
    'ns = {"s":"http://www.sitemaps.org/schemas/sitemap/0.9"}',
    'if root.tag != "{" + ns["s"] + "}urlset": raise ValueError("Invalid sitemap")',
    'print(json.dumps([(loc.text or "").strip() for loc in root.findall("s:url/s:loc", ns)]))'
  ].join('\n')], { input: xml, encoding: 'utf8' }));
  const published = locations.filter(url => new URL(url).pathname.startsWith('/menu/'));
  const routes = new Set(published);
  if (published.length !== products.length || routes.size !== products.length ||
      products.some(p => !routes.has(ORIGIN + productPath(p)))) {
    throw new Error('Products and published sitemap paths differ. Refresh both snapshots and check missing or renamed products.');
  }
  const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
  return { products, evidence: { source: 'offline-public-snapshot', products: products.length,
    productRoutesMatched: routes.size, catalogueSHA256: sha256(data), sitemapSHA256: sha256(xml) } };
}

function hasPrice(product) {
  let variants = product.variants;
  if (typeof variants === 'string' && variants) {
    try { variants = JSON.parse(variants); } catch { return false; }
  }
  const positive = price => Number.isFinite(Number(price)) && Number(price) > 0;
  if (!variants) return positive(product.price);
  const disabled = Array.isArray(variants._disabled) ? variants._disabled : [];
  const sizes = ['small', 'medium', 'large'].filter(size => variants[size] !== undefined && !disabled.includes(size));
  return sizes.length > 0 && sizes.every(size => positive(variants[size]));
}

// Check original fields even if the storefront substitutes a safe logo or omits text.
function catalogueFindings(products) {
  const findings = [];
  for (const product of products) {
    const url = productPath(product);
    const image = String(product.image || '').trim();
    const add = (code, detail) => findings.push({ url, code, detail, severity: 'warning' });
    if (!image) add('missing-product-image', 'No product photograph in catalogue');
    else {
      let host;
      try { host = new URL(image, ORIGIN).hostname; } catch { add('invalid-product-image', 'Invalid catalogue image URL'); }
      if (/(^|\.)(placeholder\.com|placehold\.co|placehold\.it)$/i.test(host)) {
        add('placeholder-product-image', 'Catalogue photograph is a placeholder');
      }
    }
    const description = String(product.description || '').trim();
    if (!description || description === 'T') add('incomplete-product-description', 'Confirm product copy and pack details with the catalogue owner');
    if (!hasPrice(product)) add('unverified-product-price', 'Confirm base price or enabled size prices before publishing');
  }
  return findings;
}

module.exports = { auditOptions, readSnapshot, catalogueFindings };
