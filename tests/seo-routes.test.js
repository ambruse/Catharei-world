const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { registerCatalogueSeo } = require('../catalogue-seo');
const root = path.resolve(__dirname, '..');
const products = [
  { id: 1, name: 'Pistachio Baklava', name_ar: 'بقلاوة', category: 'arabic_sweets', price: '120', description: '1kg box', featured: 1 },
  { id: 2, name: 'Cake', category: 'cakes', price: '100' },
  { id: 3, name: 'Luqaimat', category: 'arabic_sweets', price: '40' }
];
// Exercise the actual route handlers and templates without native SQLite dependencies.
function render(url, rows = products, error = null, sourceRoot = root) {
  const routes = [];
  registerCatalogueSeo({ get: (route, handler) => routes.push({ route, handler }) }, () => ({ all: (sql, params, callback) => callback(error, rows) }), sourceRoot);
  const parsed = new URL(url, 'http://localhost');
  const route = routes.find(({ route }) => Array.isArray(route) ? route.includes(parsed.pathname) || (route.includes('/navigation/:category.html') && parsed.pathname.startsWith('/navigation/')) : route === parsed.pathname || (route === '/menu/:slug' && parsed.pathname.startsWith('/menu/')));
  assert.ok(route, url);
  const response = { statusCode: 200, headers: {}, body: '', set(k,v) { this.headers[k] = v; return this; }, status(v) { this.statusCode=v; return this; }, type(v) { this.headers.type=v; return this; }, send(v) { this.body=v; return this; }, redirect(code, url) { this.statusCode=code; this.headers.location=url; return this; } };
  route.handler({ path: parsed.pathname, originalUrl: parsed.pathname + parsed.search, query: Object.fromEntries(parsed.searchParams), params: { slug: parsed.pathname.split('/').pop() } }, response, () => { response.statusCode=404; });
  return response;
}
test('language variants have reciprocal alternates, self canonicals and accessible switching', () => {
  for (const lang of ['en', 'ar']) {
    const response=render(`/menu.html?lang=${lang}`);
    const canonical='https://www.catharei.com/menu.html'+(lang==='ar'?'?lang=ar':'');
    assert.ok(response.body.includes(`rel="canonical" href="${canonical}"`));
    assert.match(response.body,/hreflang="en-QA"/);
    assert.match(response.body,/hreflang="ar-QA"/);
    assert.match(response.body,/id="lang-ar" href="\/menu.html\?lang=ar"/);
    if(lang==='ar') assert.match(response.body,/<html lang="ar" dir="rtl">/);
  }
  assert.match(render('/menu.html?q=cake').headers['X-Robots-Tag'],/noindex/);
  assert.match(render('/sitemap.xml').body,/<loc>https:\/\/www.catharei.com\/menu.html\?lang=ar<\/loc>/);
});
test('baklava landing page uses active query results and disappears from sitemap when unavailable', () => {
  const response=render('/baklava-qatar.html');
  assert.equal(response.statusCode,200);
  assert.match(response.body,/Pistachio Baklava/);
  assert.doesNotMatch(response.body,/id="product-2"/);
  assert.match(response.body,/<a href="\/menu\/pistachio-baklava-1">View product &amp; order/);
  assert.match(render('/').body,/href="\/baklava-qatar.html"/);
  assert.match(render('/sitemap.xml').body,/baklava-qatar.html/);
  assert.doesNotMatch(render('/sitemap.xml',[]).body,/baklava-qatar.html/);
  assert.match(render('/baklava-qatar.html',[]).headers['X-Robots-Tag'],/noindex/);
  const failure=render('/baklava-qatar.html',[],new Error('offline'));
  assert.equal(failure.statusCode,503);
  assert.match(failure.headers['X-Robots-Tag'],/noindex/);
});
test('rendered public templates have unique titles, canonical URLs and parseable structured data', () => {
  const urls=['/','/menu.html','/menu.html?lang=ar','/navigation/cakes.html','/navigation/Arabic_sweets.html','/navigation/oriental_sweets.html','/navigation/savories.html','/baklava-qatar.html','/luqaimat-qatar.html','/menu/pistachio-baklava-1'];
  const titles=new Set();
  for(const url of urls) {
    const {body,statusCode}=render(url);
    assert.equal(statusCode,200,url);
    const title=body.match(/<title>(.*?)<\/title>/s)?.[1];
    assert.ok(title && !titles.has(title),url); titles.add(title);
    assert.equal((body.match(/<h1\b/g)||[]).length,1,url);
    assert.equal((body.match(/rel="canonical"/g)||[]).length,1,url);
    for(const match of body.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) JSON.parse(match[1]);
  }
});
test('catalogue source preserves replacement tokens in product text and safe JSON-LD', () => {
  const response=render('/menu.html',[{...products[0],name:'Cake $& </script>'}]);
  assert.match(response.body,/Cake \$&amp; &lt;\/script&gt;/);
  const data=JSON.parse(response.body.match(/id="catalogue-schema"[^>]*>([\s\S]*?)<\/script>/)[1]);
  assert.equal(data.itemListElement[0].name,'Cake $& </script>');
});

test('sitemap follows article additions and removals and handles corrupt records safely', () => {
  const temporary = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'catharei-sitemap-'));
  try {
    fs.copyFileSync(path.join(root, 'sitemap.xml'), path.join(temporary, 'sitemap.xml'));
    fs.writeFileSync(path.join(temporary, 'posts.json'), JSON.stringify([{ slug: 'new-article' }, { slug: 'new-article' }]));
    const sitemap = render('/sitemap.xml', products, null, temporary);
    assert.equal(sitemap.statusCode, 200);
    assert.equal((sitemap.body.match(/<loc>https:\/\/www.catharei.com\/blog\/new-article<\/loc>/g) || []).length, 1);
    assert.doesNotMatch(sitemap.body, /history-of-luqaimat/);
    fs.writeFileSync(path.join(temporary, 'posts.json'), '{invalid');
    assert.equal(render('/sitemap.xml', products, null, temporary).statusCode, 503);
  } finally {
    fs.rmSync(temporary, { recursive: true, force: true });
  }
});

test('policy schema describes its own page and promotional pages omit invisible FAQ markup', () => {
  const schemas = file => [...fs.readFileSync(path.join(root, file), 'utf8').matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].flatMap(match => { const value = JSON.parse(match[1]); return value['@graph'] || [value]; });
  for (const file of ['privacy.html', 'terms.html']) {
    const page = schemas(file).find(entity => entity['@type'] === 'WebPage');
    assert.equal(page?.url, 'https://www.catharei.com/' + file);
    assert.ok(page['@id'].startsWith(page.url));
    assert.ok(!schemas(file).some(entity => entity['@type'] === 'CollectionPage'));
  }
  for (const file of ['corporate-gifting.html', 'ramadan-eid.html', 'faq.html']) {
    assert.ok(!schemas(file).some(entity => entity['@type'] === 'FAQPage'), file);
  }
});

test('empty categories and search states have matching noindex directives and sitemap exclusions', () => {
  for (const url of ['/navigation/cakes.html', '/navigation/special_cakes.html', '/navigation/oriental_sweets.html']) {
    const response = render(url, []);
    assert.match(response.headers['X-Robots-Tag'], /noindex/);
    assert.match(response.body, /<meta name="robots" content="noindex, follow">/);
    assert.doesNotMatch(response.body, /name="robots" content="index/);
    assert.ok(!render('/sitemap.xml', []).body.includes('https://www.catharei.com' + url));
  }
  const special = [{ id: 9, name: 'Celebration Cake', category: 'special_cakes', price: 100 }];
  assert.ok(render('/sitemap.xml', special).body.includes('/navigation/special_cakes.html'));
  assert.equal(render('/navigation/special_cakes.html', special).headers['X-Robots-Tag'], undefined);
  for (const url of ['/menu.html?q=', '/menu.html?q=cake', '/menu.html?lang=ar&q=cake']) {
    const response = render(url);
    assert.match(response.body, /name="robots" content="noindex, follow"/);
    assert.match(response.headers['X-Robots-Tag'], /noindex/);
    assert.doesNotMatch(response.body, /rel="canonical" href="[^"]*[?&]q=/);
  }
});

test('runtime sitemap destinations are unique, self-canonical and indexable in generated HTML', () => {
  const xml = render('/sitemap.xml').body;
  const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]);
  assert.equal(new Set(urls).size, urls.length);
  for (const url of urls) {
    const parsed = new URL(url);
    if (parsed.pathname.startsWith('/blog')) continue; // Blog source is checked separately.
    let response;
    if (parsed.pathname === '/' || parsed.pathname === '/menu.html' || parsed.pathname.startsWith('/navigation/') || parsed.pathname.startsWith('/menu/') || /(?:baklava|luqaimat)-qatar/.test(parsed.pathname)) response = render(parsed.pathname + parsed.search);
    else response = { statusCode: 200, body: fs.readFileSync(path.join(root, parsed.pathname.slice(1)), 'utf8'), headers: {} };
    assert.equal(response.statusCode, 200, url);
    assert.ok(response.body.includes(`rel="canonical" href="${url}"`), url);
    assert.doesNotMatch(response.headers['X-Robots-Tag'] || '', /noindex/, url);
    assert.doesNotMatch(response.body, /name="robots" content="noindex/, url);
  }
});

test('missing and renamed product URLs do not produce soft 404s or lose query parameters', () => {
  assert.equal(render('/menu/unknown-999').statusCode, 404);
  assert.equal(render('/menu/not-a-product').statusCode, 404);
  const renamed = render('/menu/old-name-1?lang=ar&utm_source=test');
  assert.equal(renamed.statusCode, 301);
  assert.equal(renamed.headers.location, '/menu/pistachio-baklava-1?lang=ar&utm_source=test');
  assert.equal(render('/menu/pistachio-baklava-1', []).statusCode, 404);
  assert.equal(render('/menu/pistachio-baklava-1', [], new Error('offline')).statusCode, 503);
});

test('product and article metadata preserve literal replacement tokens and connect page entities', () => {
  const product = { ...products[0], name: 'Cake $& "Special"', image: '/images/background/hero_spread.webp' };
  const html = render('/menu/cake-special-1', [product]).body;
  assert.match(html, /<title>Cake \$&amp; &quot;Special&quot; in Doha, Qatar \| CATHAREi<\/title>/);
  assert.match(html, /og:image:alt" content="Cake \$&amp; &quot;Special&quot;"/);
  const nodes = [...html.matchAll(/type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap(match => JSON.parse(match[1]));
  const item = nodes.find(node => node['@type'] === 'Product');
  const page = nodes.find(node => node['@type'] === 'WebPage');
  assert.equal(page.mainEntity['@id'], item['@id']);
  assert.equal(item.offers.price, '120.00');
  assert.equal(item.offers.seller['@id'], 'https://www.catharei.com/#organization');
  const post = { slug: 'literal', title: 'Luqaimat $&', desc: 'A $& description', cover: '/images/background/hero_spread.webp', date: '2026-11-16' };
  const article = require('../seo').postMetadata(fs.readFileSync(path.join(root, 'blog.html'), 'utf8'), post);
  assert.match(article, /<title>Luqaimat \$&amp; \| CATHAREi<\/title>/);
  const graph = [...article.matchAll(/type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(match => JSON.parse(match[1]));
  assert.equal(graph.find(node => node['@type'] === 'WebPage').mainEntity['@id'], graph.find(node => node['@type'] === 'BlogPosting')['@id']);
});

test('placeholder product imagery is not advertised as an actual product photo', () => {
  for (const image of ['https://via.placeholder.com/400x300?text=Baklava', 'https://placehold.co/400x300', '']) {
    const body=render('/menu/pistachio-baklava-1',[{...products[0],image}]).body;
    const nodes=[...body.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].flatMap(match=>JSON.parse(match[1]));
    assert.equal(nodes.find(node=>node['@type']==='Product').image,undefined);
    assert.match(body, /property="og:image" content="https:\/\/www.catharei.com\/images\/misc\/Catharei_logo.webp"/);
    assert.match(body, /name="twitter:image:alt" content="CATHAREi Bakery &amp; Sweets logo"/);
    assert.match(body, /<img class="product-page-img"[^>]+src="\/images\/misc\/Catharei_logo.webp" alt=""/);
    if (image) assert.ok(!body.includes(image), 'No placeholder requests from markup or cart');
    assert.match(body,/id="product-page-add"/);
  }
});
test('real local and CDN product photos remain in Product and social metadata', () => {
  for (const image of ['/images/products/real-baklava.webp','https://cdn.example.test/baklava.webp']) {
    const body=render('/menu/pistachio-baklava-1',[{...products[0],image}]).body;
    const nodes=[...body.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].flatMap(match=>JSON.parse(match[1]));
    const expected=new URL(image,'https://www.catharei.com').href;
    assert.equal(nodes.find(node=>node['@type']==='Product').image,expected);
    assert.ok(body.includes(`property="og:image" content="${expected}"`));
  }
});

test('Arabic menu links and product actions retain language without changing canonical product identity', () => {
  const row = { id: 9, name: 'Baklava', description: 'T', price: 95, category: 'arabic_sweets' };
  const menu = render('/menu.html?lang=ar', [row]).body;
  assert.equal(menu.match(/href="\/menu\/baklava-9\?lang=ar"/g).length, 2);
  assert.doesNotMatch(menu, /<a [^>]*href="\/menu.html"/);
  const ar = render('/menu/baklava-9?lang=ar', [row, products[0]]).body;
  for (const value of ['<html lang="ar" dir="rtl">', '<h1>بقلاوة</h1>', 'أضف إلى السلة', '/menu.html?lang=ar#product-9', '/menu/pistachio-baklava-1?lang=ar', 'rel="canonical" href="https://www.catharei.com/menu/baklava-9"']) assert.ok(ar.includes(value), value);
  assert.doesNotMatch(ar, /hreflang=/);
  assert.match(ar, /"inLanguage":"ar-QA"/);
  const en = render('/menu/baklava-9', [row]).body;
  assert.doesNotMatch(en, /<p>T<|– T\.|"description":"T"/);
  assert.match(en, /QAR 95\.00/);
  assert.match(render('/menu/baklava-9', [{ ...row, description: 'New pack' }]).body, /New pack/);
});

test('special cake cross-link requires inventory and the menu preloads its real stage image', () => {
  const href = 'href="/navigation/special_cakes.html"';
  assert.ok(!render('/navigation/cakes.html').body.includes(href));
  assert.ok(render('/navigation/cakes.html', [...products, {id: 8, category: 'special_cakes', name: 'Wedding'}]).body.includes(href));
  assert.ok(render('/menu.html').body.includes('rel="preload" href="/images/background/backgorund.webp"'));
});

test('the luqaimat guide identifies the source, spelling, Arabic menu and inventory slot', () => {
  const post = require('../posts.json').find(post => post.slug === 'history-of-luqaimat');
  for (const value of ['luqimat', 'visitqatar.com/intl-en/about-qatar/traditions/ramadan', '/menu.html?lang=ar', '<!-- luqaimat-link -->']) assert.ok(post.body.includes(value));
});

test('category cards reserve the same media area before and after enhancement', () => {
  const html = render('/navigation/cakes.html', [{...products[1], image: '/images/cake.webp'}]).body;
  assert.match(html, /id="product-2"><div class="menu-product-media"><img/);
  assert.match(html, /class="menu-item-actions"><a href="\/menu\/cake-2"/);
});

test('category direction follows the explicit language then saved preference before paint', () => {
  const head = render('/navigation/cakes.html').body.split('</head>')[0];
  const boot = [...head.matchAll(/<script>([\s\S]*?)<\/script>/g)].find(m => m[1].includes('catharei-lang'));
  for (const [search, saved, expected] of [['?lang=en','ar','ltr'], ['','ar','rtl'], ['?lang=ar','en','rtl']]) {
    const document = {documentElement:{dir:'ltr'}};
    require('node:vm').runInNewContext(boot[1], {URLSearchParams, document, location:{search}, localStorage:{getItem:()=>saved}});
    assert.equal(document.documentElement.dir, expected);
  }
});

test('baklava copy distinguishes the observed price from unconfirmed pack sizes', () => {
  const html = render('/baklava-qatar.html', [{id:9,name:'Baklava',description:'T',price:95}]).body;
  assert.match(html, /QAR 95\.00/);
  assert.match(html, /ask your branch about the pack weight/);
  assert.doesNotMatch(html, /pack descriptions|>T</);
});
