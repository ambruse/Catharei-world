// Dependency-free checks for this site's generated HTML conventions, not a browser parser.
const ORIGIN = 'https://www.catharei.com';
const decode = value => String(value).replace(/&(?:amp|quot|apos|lt|gt);|&#(?:x[0-9a-f]+|\d+);/gi, token => {
  const named = { '&amp;': '&', '&quot;': '"', '&apos;': "'", '&lt;': '<', '&gt;': '>' };
  if (named[token]) return named[token];
  if (!token.startsWith('&#')) return token;
  const number = token[2].toLowerCase() === 'x' ? parseInt(token.slice(3), 16) : parseInt(token.slice(2), 10);
  return number > 0 && number <= 0x10ffff ? String.fromCodePoint(number) : token;
});
const plain = value => decode(value.replace(/<[^>]*>/g, '')).replace(/\s+/g, ' ').trim();
function attrs(tag) {
  const output = {};
  for (const match of tag.matchAll(/([^\s=<>/]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)) output[match[1].toLowerCase()] = decode(match[2] ?? match[3] ?? match[4]);
  return output;
}
function tags(html, name) {
  return [...html.matchAll(new RegExp(`<${name}\\b(?:[^>"']|"[^"]*"|'[^']*')*>`, 'gi'))].map(match => attrs(match[0]));
}
function inspectDocument({ url, html, headers = {}, status = 200 }) {
  const findings = [];
  const add = (code, detail) => findings.push({ url, code, detail });
  const clean = html.replace(/<!--[\s\S]*?-->/g, '');
  const visible = clean.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
  const head = visible.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1] || '';
  const titles = [...head.matchAll(/<title\b[^>]*>([\s\S]*?)<\/title>/gi)].map(match => plain(match[1]));
  const meta = tags(head, 'meta');
  const descriptions = meta.filter(tag => tag.name?.toLowerCase() === 'description');
  const canonicals = tags(head, 'link').filter(tag => tag.rel?.toLowerCase().split(/\s+/).includes('canonical'));
  if (status !== 200) add('unexpected-status', `Expected 200, received ${status}`);
  if (titles.length !== 1 || !titles[0]) add('title', 'Expected exactly one non-empty title');
  if (descriptions.length !== 1 || !descriptions[0].content?.trim()) add('description', 'Expected exactly one non-empty meta description');
  if (canonicals.length !== 1 || !canonicals[0].href) add('canonical', 'Expected exactly one canonical URL');
  const canonical = canonicals[0]?.href;
  if (canonical) {
    try {
      const parsed = new URL(canonical);
      if (parsed.origin !== ORIGIN || parsed.hash || parsed.username || parsed.password) add('canonical-host', canonical);
      if (canonical !== new URL(url, ORIGIN).href) add('canonical-target', `Expected self canonical, received ${canonical}`);
    } catch { add('canonical-url', canonical); }
  }
  const h1 = [...visible.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].map(match => plain(match[1]));
  if (h1.length !== 1 || !h1[0]) add('h1', 'Expected one meaningful primary heading');
  const directives = meta.filter(tag => /^(robots|googlebot)$/i.test(tag.name || '')).map(tag => tag.content || '');
  for (const [key, value] of Object.entries(headers)) if (key.toLowerCase() === 'x-robots-tag') directives.push(String(value));
  const tokens = directives.join(',').toLowerCase().split(/[\s,:]+/);
  const noindex = tokens.includes('noindex') || tokens.includes('none');
  if (noindex && (tokens.includes('index') || tokens.includes('all'))) add('robots-conflict', 'Both index and noindex directives present');
  if ((tokens.includes('nofollow') || tokens.includes('none')) && (tokens.includes('follow') || tokens.includes('all'))) add('robots-conflict', 'Both follow and nofollow directives present');
  for (const img of tags(visible, 'img')) {
    if (!Object.hasOwn(img, 'alt')) add('image-alt', img.src || 'Image without src');
    try {
      if (['via.placeholder.com', 'placehold.co', 'placehold.it', 'placeholder.com'].includes(new URL(img.src, ORIGIN).hostname) && !findings.some(item => item.code === 'placeholder-image')) findings.push({url,code:'placeholder-image',detail:'Visible catalogue image is a placeholder; supply an actual product photo',severity:'warning'});
    } catch { /* Invalid image URLs can be reviewed independently of alt text. */ }
    // Explicit empty alt is valid for decorative imagery; descriptions need human review.
  }
  const types = new Set();
  function inspectValue(value) {
    if (Array.isArray(value)) return value.forEach(inspectValue);
    if (!value || typeof value !== 'object') return;
    for (const type of [].concat(value['@type'] || [])) types.add(type);
    for (const child of Object.values(value)) {
      if (typeof child === 'string' && /^https?:\/\/(?:www\.)?catharei\.com(?:[/:?#]|$)/i.test(child) && !child.startsWith(ORIGIN + '/') && child !== ORIGIN) add('schema-host', child);
      else if (typeof child === 'object') inspectValue(child);
    }
  }
  for (const block of clean.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    if (attrs(block[1]).type?.toLowerCase() !== 'application/ld+json') continue;
    try { inspectValue(JSON.parse(block[2])); } catch { add('json-ld', 'Invalid structured-data JSON'); }
  }
  const links = [];
  for (const tag of [...tags(visible, 'a'), ...tags(head, 'link')]) {
    if (!tag.href) continue;
    try {
      const dest = new URL(tag.href, new URL(url, ORIGIN));
      if (['catharei.com', 'www.catharei.com'].includes(dest.hostname) && dest.origin !== ORIGIN) add('internal-host', tag.href);
      if (dest.origin === ORIGIN) links.push(dest.href);
    } catch { add('invalid-link', tag.href); }
  }
  for (const tag of meta.filter(tag => ['og:url', 'og:image', 'twitter:image'].includes(tag.property || tag.name))) {
    try {
      const dest = new URL(tag.content);
      const pageUrl = (tag.property || tag.name) === 'og:url';
      const ownedHost = ['catharei.com', 'www.catharei.com'].includes(dest.hostname);
      if ((pageUrl || ownedHost) && dest.origin !== ORIGIN) add('social-host', tag.content);
      if (pageUrl && tag.content !== canonical) add('social-canonical', 'Sharing URL differs from canonical');
      if (['localhost', '127.0.0.1', '::1'].includes(dest.hostname) || dest.hostname.endsWith('.vercel.app')) add('preview-host', tag.content);
      if (dest.hostname === 'via.placeholder.com' && !findings.some(item => item.code === 'placeholder-image')) findings.push({url,code:'placeholder-image',detail:'Catalogue uses a placeholder social image; confirm actual production asset',severity:'warning'});
    } catch { add('social-url', tag.content || 'Missing social URL'); }
  }
  return { url, title: titles[0] || '', canonical, noindex, types: [...types], findings, links };
}
function duplicateTitles(pages) {
  const seen = new Map(), findings = [];
  for (const page of pages) {
    if (page.noindex || !page.title) continue;
    const title = page.title.toLocaleLowerCase();
    if (seen.has(title)) findings.push({ url: page.url, code: 'duplicate-title', detail: `Same title as ${seen.get(title)}` });
    else seen.set(title, page.url);
  }
  return findings;
}
function inspectSitemap({ status, xml, pages }) {
  const findings = [], locations = [];
  const add = (code, detail) => findings.push({url:'/sitemap.xml',code,detail});
  if (status !== 200) add('sitemap-status', `Expected 200, received ${status}`);
  if (!/<urlset\b[^>]*xmlns=["']http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9["'][^>]*>/i.test(xml) || !/<\/urlset>\s*$/.test(xml)) add('sitemap-format', 'Expected sitemap urlset namespace and closing element');
  const known = new Map(pages.map(page => [new URL(page.url, ORIGIN).href, page]));
  for (const match of xml.matchAll(/<loc>([^<]*)<\/loc>/g)) {
    const url = decode(match[1].trim());
    if (locations.includes(url)) add('sitemap-duplicate', url);
    locations.push(url);
    let parsed;
    try { parsed = new URL(url); } catch { add('sitemap-url', url); continue; }
    if (parsed.origin !== ORIGIN || parsed.hash) add('sitemap-host', url);
    const page = known.get(url);
    if (!page) add('sitemap-destination', `Not present in audited route inventory: ${url}`);
    else if (page.noindex || page.canonical !== url || page.findings.some(item => item.code === 'unexpected-status')) add('sitemap-indexability', url);
  }
  if (!locations.length) add('sitemap-empty', 'No locations');
  for (const page of pages) if (!page.noindex && page.canonical && !locations.includes(page.canonical)) add('sitemap-omission', page.url);
  return { locations, findings };
}
module.exports = { ORIGIN, decode, attrs, tags, inspectDocument, duplicateTitles, inspectSitemap };
