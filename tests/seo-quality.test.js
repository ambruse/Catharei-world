const {test} = require('node:test');
const assert = require('node:assert/strict');
const {inspectDocument, duplicateTitles, inspectSitemap, ORIGIN} = require('../scripts/lib/seo-quality.cjs');
const html = `<html><head><title>Baklava &amp; sweets</title><meta content='Real products' name='description'><link href='${ORIGIN}/' rel='canonical'><meta name='robots' content='index,follow'></head><body><h1>Baklava</h1><img src='/image.webp' alt='Baklava'><img src='/decoration.webp' alt=''><script type='application/ld+json'>{"@type":"WebPage","url":"${ORIGIN}/"}</script></body></html>`;
const check = (source=html, extra={}) => inspectDocument({url:'/',html:source,...extra});
const codes = result => result.findings.map(item => item.code);
test('audit accepts real descriptions, decorative empty alt, arbitrary attribute order and external image CDNs', () => {
 const page = check(html.replace('</head>', '<meta property="og:image" content="https://cdn.example.com/photo.webp"></head>'));
 assert.deepEqual(page.findings, []);
 assert.equal(page.title, 'Baklava & sweets');
 assert.deepEqual(page.types, ['WebPage']);
});
test('audit detects removed/duplicate metadata and incorrect canonical targets', () => {
 assert.ok(codes(check(html.replace(/<title>.*?<\/title>/,''))).includes('title'));
 assert.ok(codes(check(html.replace("content='Real products'", "content=''"))).includes('description'));
 assert.ok(codes(check(html.replace(/<link[^>]*>/,''))).includes('canonical'));
 assert.ok(codes(check(html.replace('</head>', `<link rel='canonical' href='${ORIGIN}/'></head>`))).includes('canonical'));
 assert.ok(codes(check(html.replace(`href='${ORIGIN}/'`, `href='${ORIGIN}/contact.html'`))).includes('canonical-target'));
});
test('audit flags non-production hosts without treating third-party image CDNs as site canonical hosts', () => {
 assert.ok(codes(check(html.replace(`href='${ORIGIN}/'`, "href='http://catharei.com/'"))).includes('canonical-host'));
 assert.ok(codes(check(html.replace('</body>', '<a href="https://catharei.com/contact.html">Contact</a></body>'))).includes('internal-host'));
 assert.ok(codes(check(html.replace('</head>', '<meta property="og:url" content="https://preview.vercel.app/"></head>'))).includes('preview-host'));
 assert.ok(codes(check(html.replace(`"url":"${ORIGIN}/"`, '"url":"http://catharei.com/"'))).includes('schema-host'));
});
test('audit detects header/meta robots conflict and recognizes intentional noindex', () => {
 assert.ok(codes(check(html,{headers:{'x-robots-tag':'noindex, follow'}})).includes('robots-conflict'));
 const page=check(html.replace('index,follow','noindex,follow'),{headers:{'X-Robots-Tag':'noindex, follow'}});
 assert.equal(page.noindex,true); assert.deepEqual(page.findings,[]);
});
test('audit reports missing alt, malformed JSON-LD and malformed links without throwing', () => {
 const page=check(html.replace(" alt='Baklava'",'').replace('"@type":"WebPage"','"@type":broken').replace('</body>','<a href="http://[bad">bad</a></body>'));
 assert.ok(codes(page).includes('image-alt')); assert.ok(codes(page).includes('json-ld')); assert.ok(codes(page).includes('invalid-link'));
 assert.ok(codes(check(html,{status:302})).includes('unexpected-status'));
});
test('duplicate titles include articles and normalize entities while excluding intentionally noindex pages', () => {
 const one=check(), two=check(html.replace('Baklava &amp; sweets','Baklava &#38; sweets'),{url:'/article'});
 assert.equal(duplicateTitles([one,two]).length,1);
 assert.equal(duplicateTitles([one,{...two,noindex:true}]).length,0);
});
test('sitemap checks status, duplicates, host, missing destinations and indexing agreement', () => {
 const page=check();
 const xml=`<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${ORIGIN}/</loc></url></urlset>`;
 assert.deepEqual(inspectSitemap({status:200,xml,pages:[page]}).findings,[]);
 const bad=inspectSitemap({status:503,xml:xml.replace('</urlset>',`<url><loc>${ORIGIN}/</loc></url><url><loc>https://wrong.test/</loc></url></urlset>`),pages:[{...page,noindex:true}]});
 for(const code of ['sitemap-status','sitemap-duplicate','sitemap-host','sitemap-destination','sitemap-indexability']) assert.ok(codes(bad).includes(code),code);
 assert.ok(codes(inspectSitemap({status:200,xml:'<html>Error</html>',pages:[page]})).includes('sitemap-format'));
});
test('embedded script strings and comments are not mistaken for visible content', () => {
 assert.deepEqual(check(html.replace('</body>', '<!-- <img src="unpublished"> --><script>const sample = "<img> <h1>fake</h1>";</script></body>')).findings, []);
});
