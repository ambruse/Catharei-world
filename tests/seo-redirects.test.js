const { test } = require('node:test');
const assert = require('node:assert/strict');
const { canonicalRedirect } = require('../technical-seo');

function resolve(originalUrl, method = 'GET', hostname = 'www.catharei.com', protocol = 'https') {
  return canonicalRedirect({
    path: originalUrl.split('?')[0], originalUrl, method, hostname, protocol, headers: {}
  }, { production: true });
}

test('known article case and trailing slash variants use the existing successor in one hop', () => {
  for (const slug of ['history-of-luqaimat', 'best-arabic-sweets-gifting']) {
    const query = '?lang=ar&utm_source=story%20link';
    const target = '/blog/' + slug + query;
    for (const method of ['GET', 'HEAD']) {
      for (const suffix of ['', '/', '.html/']) {
        const input = '/BLOG/' + slug.toUpperCase() + suffix + query;
        assert.equal(resolve(input, method), target);
        assert.equal(resolve(input, method, 'catharei.com', 'http'), 'https://www.catharei.com' + target);
      }
      assert.equal(resolve(target, method), null);
    }
  }
  assert.equal(resolve('/blog/UNPUBLISHED'), null);
});

test('obsolete x-default language links collapse to the base without re-encoding campaign values', () => {
  const branch = '/locations/al-wakrah.html';
  assert.equal(resolve(branch + '?lang=x-default'), branch);
  const path = '/LOCATIONS/AL-WAKRAH.HTML/?utm_source=A%20B&lang=x-default&id=1&id=2&phrase=a+b';
  const target = branch + '?utm_source=A%20B&id=1&id=2&phrase=a+b';
  assert.equal(resolve(path, 'HEAD'), target);
  assert.equal(resolve(path, 'GET', 'catharei.com', 'http'), 'https://www.catharei.com' + target);
  assert.equal(resolve(target), null);
  assert.equal(resolve('/index.html?lang=x-default'), '/');
});

test('other query states, checkout, private paths, writes and API routes do not receive language redirects', () => {
  for (const url of [
    '/locations/al-wakrah.html?lang=ar',
    '/locations/al-wakrah.html?lang=en',
    '/menu.html?lang=ar&lang=x-default',
    '/menu.html?lang=x-default&l%61ng=en',
    '/menu.html?q=lang=x-default',
    '/menu.html?otherlang=x-default',
    '/navigation/cart.html?lang=x-default',
    '/login.html?lang=x-default',
    '/checkout.html?lang=x-default',
    '/api/products?lang=x-default',
    '/unknown?lang=x-default'
  ]) assert.equal(resolve(url), null, url);
  for (const method of ['POST', 'PUT', 'PATCH', 'DELETE']) {
    assert.equal(resolve('/api/orders?lang=x-default', method), null);
    assert.equal(resolve('/BLOG/HISTORY-OF-LUQAIMAT?lang=x-default', method), null);
  }
});
