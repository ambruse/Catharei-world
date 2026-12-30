const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { spawnSync } = require('node:child_process');
const { productPath } = require('../catalogue-seo');
const { auditOptions, readSnapshot, catalogueFindings } = require('../scripts/lib/seo-catalogue.cjs');

const cake = {id: 11, name: 'Chocolate Cake', category: 'cakes', image: '/images/cake.webp', price: 30, active: 1, description: 'A chocolate cake'};
const sweet = {...cake, id: 12, name: 'Baklava', category: 'arabic_sweets'};

function fixture(t, products, published = products) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'catharei-fixture-'));
  t.after(() => fs.rmSync(dir, {recursive: true, force: true}));
  const catalogue = path.join(dir, 'products.json');
  const sitemap = path.join(dir, 'sitemap.xml');
  const urls = published.map(p => '<url><loc>https://www.catharei.com' + productPath(p) + '</loc></url>');
  fs.writeFileSync(catalogue, JSON.stringify(products));
  fs.writeFileSync(sitemap, '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + urls.join('') + '</urlset>');
  return {dir, catalogue, sitemap};
}

test('snapshot audits require both inputs and never overwrite a previous report', t => {
  const {dir, catalogue, sitemap} = fixture(t, [cake]);
  assert.throws(() => auditOptions(['--catalogue', catalogue]), /Supply both/);
  assert.throws(() => auditOptions(['--sitemap', sitemap]), /Supply both/);
  assert.throws(() => auditOptions(['--output-dir', dir]), /empty/);
  const out = path.join(dir, 'reports');
  assert.deepEqual(auditOptions(['--output-dir', out, '--catalogue', catalogue, '--sitemap', sitemap]), {out, catalogue, sitemap});
});

test('a partial or ambiguous public snapshot cannot pass as complete', t => {
  const inputs = [
    [[], [cake]], [[cake], [cake,sweet]], [[cake,sweet], [cake]], [[cake], [sweet]],
    [[cake,cake], [cake]], [[cake,sweet], [cake,cake]], [[{...cake,active:0}], [cake]]
  ];
  for (const [products, published] of inputs) {
    const {catalogue, sitemap} = fixture(t, products, published);
    assert.throws(() => readSnapshot(catalogue, sitemap), /nonempty|Invalid active|paths differ/);
  }
});

test('raw photo and copy issues stay visible even when storefront fallbacks mask them', () => {
  const findings = catalogueFindings([cake, {...cake, id: 22, image: ''},
    {...sweet, image: 'https://via.placeholder.com/400', description: 'T'}]);
  assert.deepEqual(findings.map(f => f.code), ['missing-product-image', 'placeholder-product-image', 'incomplete-product-description']);
  assert.equal(findings[2].url, productPath(sweet));
});

test('audit CLI checks the supplied records and preserves duplicate title failures', t => {
  const {dir, catalogue, sitemap} = fixture(t, [cake, {...cake, id: 12}]);
  const out = path.join(dir, 'results');
  const result = spawnSync(process.execPath, [path.resolve(__dirname, '../scripts/audit-seo.cjs'),
    '--catalogue', catalogue, '--sitemap', sitemap, '--output-dir', out], {encoding:'utf8'});
  assert.equal(result.status, 1, result.stderr);
  const report = JSON.parse(fs.readFileSync(path.join(out, 'AUDIT-RESULTS.json')));
  assert.equal(report.catalogue.source, 'offline-public-snapshot');
  assert.equal(report.catalogue.productRoutesMatched, 2);
  assert.ok(report.findings.some(f => f.code === 'duplicate-title' && f.url === '/menu/chocolate-cake-12'));
});

test('catalogue prices account for available sizes without inventing a base price', () => {
  const product = {...cake, price: null, variants: '{"small":40,"medium":0,"_disabled":["medium"]}'};
  assert.deepEqual(catalogueFindings([product]), []);
  for (const variants of [null, '{', '{"small":0}', '{"small":60,"_disabled":["small"]}']) {
    assert.equal(catalogueFindings([{...product, variants}])[0].code, 'unverified-product-price');
  }
});
