const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const sharp = require('sharp');
const media = require('../catalogue-media');
const {productImages} = require('../product-images');
const {cards} = require('../catalogue-seo');

test('only storefront JPEG uploads get responsive URLs, others keep their real photos', () => {
  const src = '/images/products/1777292083261-308657434.JPEG';
  assert.equal(media.candidates(src), src + '?w=480 480w, ' + src + '?w=960 960w');
  assert.ok(cards([{name:'Lemon Cake', id:2, image:src}]).includes(media.candidates(src)));
  for (const real of ['https://cdn.example.com/cake.jpg', '/images/products/cake.webp']) {
    assert.equal(media.candidates(real), '');
    assert.equal(media.photo(real), real);
  }
  for (const bad of ['', 'https://placehold.co/100', 'https://via.placeholder.com/200', 'javascript:invalid']) {
    assert.equal(media.photo(bad), media.fallback);
    assert.ok(!media.attributes(bad, 'Pastry').includes('Pastry'));
  }
  assert.ok(media.attributes(src, '" title="test').endsWith('alt="&quot; title=&quot;test"'));
});

test('photo resizing preserves the original and falls through on other requests or invalid images', async t => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'catharei-media-'));
  t.after(() => fs.rm(dir, {recursive:true, force:true}));
  const file = path.join(dir, '123-456.jpg');
  const pixels = Buffer.alloc(1200 * 900 * 3);
  for (let i = 0; i < pixels.length; i++) pixels[i] = i * 31 % 251;
  const original = await sharp(pixels,{raw:{width:1200,height:900,channels:3}}).jpeg({quality:96}).toBuffer();
  await fs.writeFile(file,original);
  const middleware = productImages(dir);
  const get = async (w, options = {}) => {
    const req = {method:'GET', path:'/123-456.jpg', headers:{}, query:{w}, ...options};
    const res = { set(k,v) { this[k]=v; return this; }, type(mime) {this.mime=mime;return this;}, send(buf) {this.buf=buf;} };
    await middleware(req,res,()=>{res.next=true;});
    return res;
  };
  const [a,b,c] = await Promise.all([get('480'),get('480'),get('960')]);
  assert.equal(a.mime,'image/jpeg');
  assert.equal(a['Cache-Control'],'public, max-age=86400');
  assert.ok(a.buf.length < original.length);
  assert.equal((await sharp(a.buf).metadata()).width,480);
  assert.equal((await sharp(c.buf).metadata()).width,960);
  assert.deepEqual(a.buf,b.buf);
  assert.deepEqual(await fs.readFile(file),original);
  for (const args of [['400'],['480',{method:'POST'}],['960',{path:'/other.jpg'}],['480',{headers:{range:'bytes=0-2'}}]]) {
    assert.ok((await get(...args)).next);
  }
  await fs.writeFile(file, Buffer.alloc(130000));
  assert.ok((await get('480')).next);
});

test('London Cake Arabic content recognizes corrected UTF-8, respects admin edits and changed recipes', () => {
  const {localize} = require('../menu-ar');
  const source = require('node:fs').readFileSync(path.join(__dirname,'..','menu-ar.js'),'utf8');
  const record = JSON.parse(source.match(/"London Cake": (\{[^}]+\})/)[1]);
  assert.ok(record.sourceDescription.includes('✨ Freshly baked •'));
  const product = { name: 'London Cake', description: record.sourceDescription };
  assert.match(localize(product).description_ar,/كيك لندن/);
  assert.equal(localize({...product,description:'New recipe'}).description_ar,'');
  assert.equal(localize({...product,description_ar:'تفاصيل معتمدة'}).description_ar,'تفاصيل معتمدة');
});
