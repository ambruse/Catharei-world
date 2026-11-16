const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { canonicalRedirect, previewMode, registerTechnicalSeo, contentPaths } = require('../technical-seo');
const root = path.resolve(__dirname, '..');
const origin = 'https://www.catharei.com';
function request(url, method = 'GET', host = 'www.catharei.com', protocol = 'https') {
  return { originalUrl: url, path: url.split('?')[0], method, hostname: host, protocol, headers: {} };
}
test('public URL variants consolidate without loops and retain language/tracking parameters', () => {
  for (const [input, target] of [
    ['/INDEX.HTML/?lang=ar', '/?lang=ar'],
    ['/MENU.HTML/?lang=ar&utm_source=test', '/menu.html?lang=ar&utm_source=test'],
    ['/navigation/arabic_sweets.html/', '/navigation/Arabic_sweets.html'],
    ['/BLOG/history-of-luqaimat.html', '/blog/history-of-luqaimat'],
    ['/blog/history-of-luqaimat/', '/blog/history-of-luqaimat'],
    ['/navigation/customized_cakes.html/', '/navigation/cakes.html']
  ]) {
    assert.equal(canonicalRedirect(request(input)), target);
    assert.equal(canonicalRedirect(request(target)), null);
    assert.equal(canonicalRedirect(request(input, 'HEAD', 'catharei.com', 'http'), { production: true }), origin + target);
  }
  assert.equal(canonicalRedirect(request('/not-a-page/')), null);
  assert.equal(canonicalRedirect(request('/api/orders', 'POST')), null);
  assert.equal(canonicalRedirect(request('/MENU.HTML', 'POST')), null);
});
test('preview opt-in prevents indexing without blocking rendering or redirecting to production', () => {
  assert.equal(previewMode({ NODE_ENV: 'production' }), false);
  assert.equal(previewMode({ SEO_NOINDEX: 'true' }), true);
  assert.equal(previewMode({ NODE_ENV: 'staging' }), true);
  const middleware = [], routes = new Map();
  registerTechnicalSeo({ use: fn => middleware.push(fn), get: (route, fn) => routes.set(route, fn) }, { production: true, preview: true });
  const headers = {};
  let body;
  const res = { set: (key, value) => { headers[key] = value; return res; }, type: () => res, send: value => { body = value; }, redirect: () => assert.fail('Preview redirected to production') };
  let next = false;
  middleware[0](request('/', 'GET', 'preview.example.test', 'http'), res, () => { next = true; });
  assert.equal(next, true);
  assert.equal(headers['X-Robots-Tag'], 'noindex, follow');
  routes.get('/robots.txt')(request('/robots.txt'), res);
  const robots = body;
  assert.match(robots, /Allow: \//);
  assert.doesNotMatch(robots, /Sitemap:|Disallow: \/\s/);
});
test('public templates have complete social metadata and page graphs with working breadcrumb destinations', () => {
  for (const route of contentPaths) {
    if (['/baklava-qatar.html', '/luqaimat-qatar.html'].includes(route)) continue;
    const file = route === '/' ? 'index.html' : route === '/blog' ? 'blog.html' : route.slice(1);
    const html = fs.readFileSync(path.join(root, file), 'utf8');
    for (const key of ['description', 'og:title', 'og:description', 'og:url', 'og:image', 'og:image:alt', 'twitter:card', 'twitter:title', 'twitter:description', 'twitter:image', 'twitter:image:alt']) {
      assert.equal((html.match(new RegExp(`(?:name|property)="${key}"`, 'g')) || []).length, 1, file + ' ' + key);
    }
    assert.equal((html.match(/<h1\b/g) || []).length, 1, file);
    const nodes = [...html.matchAll(/type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap(match => { const value = JSON.parse(match[1]); return value['@graph'] || [value]; });
    const page = nodes.find(node => ['WebPage', 'AboutPage', 'ContactPage', 'CollectionPage'].includes(node['@type']));
    assert.equal(page['@id'], origin + route + '#webpage', file);
    assert.equal(page.isPartOf['@id'], origin + '/#website', file);
    for (const node of nodes) {
      if (node['@type'] === 'Service') {
        assert.equal(node.breadcrumb, undefined, file);
        assert.equal(node.provider['@id'], origin + '/#organization', file);
      }
      if (node['@type'] === 'Bakery') assert.equal(node.parentOrganization['@id'], origin + '/#organization', file);
      if (node['@type'] === 'BreadcrumbList') {
        for (const item of node.itemListElement) assert.ok(contentPaths.includes(new URL(item.item).pathname), file + ' ' + item.item);
      }
      assert.equal(node.aggregateRating, undefined, file);
    }
  }
});
test('schema and visible help text do not reinstate unsupported availability or certification claims', () => {
  for (const file of ['index.html', 'faq.html', 'corporate-gifting.html', 'ramadan-eid.html', 'locations/al-aziziya.html', 'locations/al-wakrah.html', 'locations/al-kharaitiyat.html']) {
    assert.doesNotMatch(fs.readFileSync(path.join(root, file), 'utf8'), /year-round|halal certification|All certified ingredients|Trusted by thousands|preservative-free/i, file);
  }
});
