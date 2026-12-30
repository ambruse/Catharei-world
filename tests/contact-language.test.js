const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const source = fs.readFileSync(require.resolve('../script.js'), 'utf8');
const analytics = source.split('// BEGIN CONTACT ANALYTICS')[1].split('// END CONTACT ANALYTICS')[0];
function setup(hostname = 'www.catharei.com') {
  const calls = [], handlers = [];
  const window = { location: { hostname }, gtag: (...args) => calls.push(args) };
  const document = { addEventListener: (_, fn) => handlers.push(fn) };
  const context = vm.createContext({ window, document });
  vm.runInContext(analytics, context);
  const click = (href, extra = {}) => handlers[0]({ target: { closest: () => ({ getAttribute: () => href }) }, ...extra });
  return { window, calls, handlers, context, click };
}
test('branch and partner interactions send only approved labels, once per click', () => {
  const app = setup();
  vm.runInContext(analytics, app.context);
  assert.equal(app.handlers.length, 1);
  app.click('tel:+97450942255');
  app.click('https://maps.app.goo.gl/ahWNVCNotAK1U8L78');
  app.click('https://snoonu.com/restaurants/catharei-bakery-and-sweets');
  assert.deepEqual(app.calls.map(call => call[1]), ['click_to_call', 'get_directions', 'delivery_partner_click']);
  assert.deepEqual(JSON.parse(JSON.stringify(app.calls[0][2])), {send_to: 'G-RYKLR11ZQT', branch_id: 'salwa-road'});
  assert.doesNotMatch(JSON.stringify(app.calls), /974|https:|tel:|email|address/);
});
test('unknown links and cancelled clicks do not generate contact events', () => {
  const app = setup();
  for (const href of ['tel:+97412345678', '/checkout.html?email=private', 'https://evil.example/snoonu.com', 'https://snoonu.com/restaurants/catharei-bakery-and-sweets?customer=private']) app.click(href);
  app.click('tel:+97450942255', {defaultPrevented: true});
  app.handlers[0]({target: null});
  assert.equal(app.calls.length, 0);
});
test('contact measurement respects production guard and opt-out; tag errors cannot block navigation', () => {
  const app = setup('localhost'); app.click('tel:+97450942255');
  app.window.location.hostname = 'catharei.com';
  app.window['ga-disable-G-RYKLR11ZQT'] = true; app.click('tel:+97450942255');
  assert.equal(app.calls.length, 0);
  delete app.window['ga-disable-G-RYKLR11ZQT']; delete app.window.gtag;
  assert.doesNotThrow(() => app.click('tel:+97450942255'));
  app.window.gtag = () => { throw Error('blocked'); };
  assert.doesNotThrow(() => app.click('tel:+97450942255'));
});
const language = source.slice(source.indexOf('const urlParams ='), source.indexOf('let cartItems ='));
function selectedLanguage(pathname, search, saved) {
  const values = new Map([['catharei-lang', saved]]);
  const context = vm.createContext({ URLSearchParams, window: {location:{pathname,search}}, localStorage:{getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)} });
  vm.runInContext(language, context);
  return vm.runInContext('currentLang', context);
}
test('menu URL language wins over conflicting saved preferences', () => {
  assert.equal(selectedLanguage('/menu.html', '', 'ar'), 'en');
  assert.equal(selectedLanguage('/menu.html', '?lang=en', 'ar'), 'en');
  assert.equal(selectedLanguage('/menu.html', '?lang=ar', 'en'), 'ar');
  assert.equal(selectedLanguage('/menu.html', '?lang=bad', 'ar'), 'en');
  assert.equal(selectedLanguage('/', '', 'ar'), 'ar');
});
test('optional discovery document links resolve to existing public route sources', () => {
  const content = fs.readFileSync(require.resolve('../llms.txt'), 'utf8');
  for (const match of content.matchAll(/\]\((https:\/\/www.catharei.com\/[^)]+)\)/g)) {
    const pathname = new URL(match[1]).pathname;
    assert.ok(pathname === '/blog' || fs.existsSync(require('node:path').join(__dirname, '..', pathname)), pathname);
  }
});

test('service inquiry intent adds only a fixed label and never double counts a phone click', () => {
  for (const [page, service] of [['catering','catering'], ['corporate-gifting','corporate_gifting']]) {
    const app = setup();
    app.window.location.pathname = '/' + page + '.html';
    const click = href => app.handlers[0]({target: {closest: () => ({getAttribute: () => href, closest: s => s === 'main'})}});
    click('mailto:info@catharei.com');
    click('tel:+97450942255');
    click('mailto:info@catharei.com?subject=private');
    assert.deepEqual(app.calls.map(row => row[1]), ['inquiry_email_click', 'click_to_call']);
    for (const call of app.calls) assert.equal(call[2].service, service);
    assert.doesNotMatch(JSON.stringify(app.calls), /private|974|@/);
  }
});
