// Shared by initial HTML and the interactive menu. A missing photo must
// neither contact a placeholder service nor display a different product.
(function (root) {
  const fallback = '/images/misc/Catharei_logo.webp';
  const origin = 'https://www.catharei.com';
  function photo(value) {
    try {
      const url = new URL(String(value || '').trim(), origin);
      if (!value || url.pathname === '/' || !['https:', 'http:'].includes(url.protocol) ||
          /(^|\.)(placeholder\.com|placehold\.it|placehold\.co)$/i.test(url.hostname)) return fallback;
      return url.origin === origin ? url.pathname + url.search : url.href;
    } catch { return fallback; }
  }

  function candidates(value) {
    const src = photo(value);
    return /^\/images\/products\/\d+-\d+\.jpe?g$/i.test(src)
      ? src + '?w=480 480w, ' + src + '?w=960 960w' : '';
  }

  function attributes(value, label, sizes = '(max-width: 600px) 94vw, 420px') {
    const src = photo(value);
    const options = candidates(src);
    const escape = s => String(s || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const responsive = options ? `srcset="${options}" sizes="${escape(sizes)}" ` : '';
    const missing = src === fallback;
    return `${responsive}src="${escape(src)}" alt="${missing ? '' : escape(label)}"${missing ? ' style="object-fit:contain;padding:12%"' : ''}`;
  }

  const api = { photo, candidates, attributes, fallback };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.cathareiMedia = api;
})(typeof window === 'object' ? window : globalThis);
