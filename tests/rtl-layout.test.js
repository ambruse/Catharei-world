const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const vm = require('node:vm');

const read = file => readFileSync(resolve(__dirname, '..', file), 'utf8');
const branches = ['aziziya', 'wakrah', 'kharaitiyat'].map(name => 'locations/al-' + name + '.html');
const categories = ['navigation/cakes.html', 'navigation/Arabic_sweets.html'];
const scripts = html => Array.from(html.matchAll(/<script>([\s\S]*?)<\/script>/g), match => match[1]);

test('branch direction is set in the head with explicit language ahead of stored preference', () => {
  for (const file of branches) {
    const head = read(file).split('</head>')[0];
    const boot = scripts(head).find(source => source.includes('catharei-lang'));
    for (const [search, saved, expected] of [
      ['?lang=ar', 'en', 'ar'], ['?lang=en', 'ar', 'en'], ['', 'ar', 'ar'], ['', null, 'en']
    ]) {
      const document = { documentElement: { lang: 'en', dir: 'ltr' } };
      const localStorage = { getItem: () => {
        if (saved === null) throw new Error('Storage unavailable');
        return saved;
      }};
      vm.runInNewContext(boot, { URLSearchParams, location: { search }, localStorage, document });
      assert.equal(document.documentElement.lang, expected, file);
      assert.equal(document.documentElement.dir, expected === 'ar' ? 'rtl' : 'ltr', file);
    }
  }
});

test('Arabic headings and introductions render before the storefront script without changing English text', () => {
  for (const file of [...branches, ...categories]) {
    const html = read(file).split('<script src="/script.js">')[0];
    const early = scripts(html).find(source => source.includes('dataset.ar'));
    const nodes = Array.from(html.matchAll(/<(?:h1|p) data-ar="([^"]+)"[^>]*>([^<]+)/g),
      ([, ar, textContent]) => ({ dataset: { ar }, textContent }));
    assert.equal(nodes.length, 2, file);
    const original = nodes.map(node => node.textContent);
    for (const lang of ['en', 'ar']) {
      const document = { documentElement: { lang }, querySelectorAll: () => nodes };
      vm.runInNewContext(early, { document });
      assert.deepEqual(nodes.map(node => node.textContent), lang === 'en' ? original : nodes.map(node => node.dataset.ar));
    }
    assert.ok(nodes.every(node => /[\u0621-\u064A]/.test(node.textContent)));
    if (branches.includes(file)) {
      const phone = html.match(/href="tel:\+974(\d{8})"/)[1];
      // One uninterrupted digit sequence prevents the two halves swapping in RTL.
      const digits = nodes[1].textContent.replace(/[٠-٩]/g, c => String(c.charCodeAt(0) - 0x660));
      assert.ok(digits.includes(phone), file);
    }
  }
});

test('branch actions, breadcrumbs and mobile cart/account have Arabic labels', () => {
  const source = read('script.js');
  const dictionary = vm.runInNewContext(source.slice(source.indexOf('const translations ='), source.indexOf('const urlParams =')) + '\ntranslations.ar');
  for (const file of [...branches, ...categories]) {
    const keys = Array.from(read(file).matchAll(/data-i18n="(branch\.[^"]+|cat\.\w+Crumb|nav\.(?:cart|account))"/g), match => match[1]);
    for (const key of keys) assert.match(dictionary[key], /[\u0621-\u064A]/, key);
    if (branches.includes(file)) {
      assert.ok(keys.includes('branch.directions') && keys.includes('branch.order'));
    } else {
      assert.ok(keys.includes('nav.account') && keys.includes('nav.cart'));
      assert.ok(keys.some(key => key.endsWith('Crumb')));
    }
  }
});
