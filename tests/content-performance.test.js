const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

function slideshow({ reduced = false, saveData = false } = {}) {
  const code = [...read('index.html').matchAll(/<script>([\s\S]*?)<\/script>/g)].find(match => match[1].includes('const promoSources'))[1];
  const intervals = new Map(), timeouts = new Map(), events = {};
  let id = 0, visibility;
  const img = { style: {}, src: 'original.webp', srcset: 'original-candidates' };
  const motion = { matches: reduced, addEventListener: (name, fn) => { events.motion = fn; } };
  const document = { hidden: false, getElementById: () => img, addEventListener: (name, fn) => { events[name] = fn; } };
  class Observer { constructor(fn) { visibility = fn; } observe() {} }
  vm.runInNewContext(code, {
    document, navigator: { connection: { saveData } },
    window: { IntersectionObserver: Observer, matchMedia: () => motion }, IntersectionObserver: Observer,
    setInterval: (fn, delay) => { intervals.set(++id, { fn, delay }); return id; },
    clearInterval: id => intervals.delete(id),
    setTimeout: (fn, delay) => { timeouts.set(++id, { fn, delay }); return id; },
    clearTimeout: id => timeouts.delete(id), Math: { random: () => 0.5, floor: Math.floor }
  });
  return { img, intervals, timeouts, events, document, motion, visible: value => visibility([{ isIntersecting: value }]) };
}

test('slideshow loads no new photo offscreen and retains visible timing and responsive source identity', () => {
  const app = slideshow();
  assert.equal(app.intervals.size, 0);
  app.visible(true);
  const tick = [...app.intervals.values()][0];
  assert.equal(tick.delay, 4200);
  tick.fn();
  const fade = [...app.timeouts.values()][0];
  assert.equal(fade.delay, 500);
  fade.fn();
  assert.match(app.img.src, /^\/images\/products\//);
  assert.ok(app.img.srcset.includes(app.img.src));
  assert.equal(app.img.style.opacity, 1);
  app.visible(false);
  assert.equal(app.intervals.size, 0);
  assert.equal(app.timeouts.size, 0);
});

test('hidden tabs, reduced motion and data-saving cancel slideshow work including a pending fade', () => {
  for (const options of [{ reduced: true }, { saveData: true }]) {
    const app = slideshow(options); app.visible(true);
    assert.equal(app.intervals.size, 0);
  }
  const app = slideshow(); app.visible(true);
  [...app.intervals.values()][0].fn();
  app.document.hidden = true; app.events.visibilitychange();
  assert.equal(app.intervals.size, 0);
  assert.equal(app.timeouts.size, 0);
  assert.equal(app.img.src, 'original.webp');
  app.document.hidden = false; app.events.visibilitychange();
  assert.equal(app.intervals.size, 1);
  app.motion.matches = true; app.events.motion();
  assert.equal(app.intervals.size, 0);
});

test('category enhancement reuses catalogue data and removes stale responsive candidates on CMS changes', async () => {
  const code = read('script.js').match(/async function syncCategoryCircleImages[\s\S]*?(?=\nfunction setupFAQ)/)[0];
  let fetches = 0;
  const removed = [];
  const img = { src: 'https://www.catharei.com/images/old.webp', removeAttribute: key => removed.push(key) };
  const context = {
    document: { querySelectorAll: () => [{ getAttribute: () => 'cakes', querySelector: () => img }] },
    window: { location: { href: 'https://www.catharei.com/' } }, URL, console,
    fetch: async () => { fetches++; throw Error('Unexpected request'); }
  };
  vm.createContext(context); vm.runInContext(code, context);
  await context.syncCategoryCircleImages([{ category: 'cakes', image: '/images/new.webp' }]);
  assert.equal(fetches, 0);
  assert.equal(img.src, '/images/new.webp');
  assert.deepEqual(removed, ['srcset', 'sizes']);
});

test('responsive editorial assets preserve aspect ratios and originals while reducing candidate bytes', async () => {
  const sharp = require('sharp');
  const manifest = JSON.parse(read('images/responsive/manifest.json'));
  let original = 0, mobile = 0;
  for (const [url, info] of Object.entries(manifest)) {
    assert.equal(fs.statSync(path.join(root, url)).size, info.bytes);
    original += info.bytes; mobile += info.variants[0].bytes;
    for (const candidate of info.variants) {
      const metadata = await sharp(path.join(root, candidate.url)).metadata();
      assert.equal(metadata.width, candidate.width);
      assert.ok(Math.abs(metadata.height - metadata.width * info.height / info.width) <= 1);
      assert.equal(metadata.format, 'webp');
    }
  }
  assert.ok(mobile < original);
  const home = read('index.html');
  for (const image of home.matchAll(/<img\b[^>]*class="category-img"[^>]*>/g)) {
    assert.match(image[0], /srcset=/);
    assert.match(image[0], /width="\d+" height="\d+"/);
  }
});

test('cache policy is limited to public media and videos wait for playback', () => {
  const { setPublicAssetCache } = require('../technical-seo');
  for (const file of ['photo.webp', 'clip.mp4', 'page.html', 'script.js', 'styles.css']) {
    const headers = {}; setPublicAssetCache({ setHeader: (key, value) => { headers[key] = value; } }, file);
    assert.equal(headers['Cache-Control'], /webp|mp4/.test(file) ? 'public, max-age=86400' : undefined);
  }
  assert.match(read('server.js'), /express\.static\(__dirname, \{ setHeaders: setPublicAssetCache \}\)/);
  assert.match(read('script.js'), /preload="none"/);
  assert.doesNotMatch(read('script.js'), /preload="metadata"/);
});

test('commercial pages link real tasks and avoid unsupported proof or fixed delivery promises', () => {
  const home = read('index.html');
  for (const destination of ['/catering.html', '/corporate-gifting.html', '/menu.html?lang=ar']) assert.ok(home.includes(`href="${destination}"`));
  for (const file of ['catering.html', 'corporate-gifting.html', 'ramadan-eid.html']) {
    const html = read(file);
    assert.match(html, /preparation time|preparation times|Preparation times/);
    assert.match(html, /href="tel:\+97450942255"/);
    assert.doesNotMatch(html, /trusted by leading corporations|government entities|No preservatives|hot-delivered|Same-day delivery available/i);
  }
  assert.doesNotMatch(home, /Days of fresh luqaimat|Al Wakrah Main Street/);
  const contact = read('contact.html');
  for (const phone of ['50942255','40075555','55392255']) assert.match(contact, new RegExp('href="tel:\\+974'+phone+'"'));
});
