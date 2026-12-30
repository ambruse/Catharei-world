const ORIGIN = 'https://www.catharei.com';

const aliases = {
  '/index.html': '/',
  '/blog.html': '/blog',
  '/blog/history-of-luqaimat.html': '/blog/history-of-luqaimat',
  '/blog/best-arabic-sweets-gifting.html': '/blog/best-arabic-sweets-gifting',
  '/navigation/customized_cakes.html': '/navigation/cakes.html',
  '/navigation/special.html': '/menu.html'
};
const contentPaths = [
  '/', '/blog', '/menu.html', '/about.html', '/contact.html', '/catering.html',
  '/delivery.html', '/corporate-gifting.html', '/ramadan-eid.html', '/faq.html',
  '/privacy.html', '/terms.html', '/baklava-qatar.html', '/luqaimat-qatar.html',
  '/navigation/Arabic_sweets.html', '/navigation/cakes.html',
  '/navigation/oriental_sweets.html', '/navigation/savories.html', '/navigation/special_cakes.html',
  '/locations/al-aziziya.html', '/locations/al-wakrah.html', '/locations/al-kharaitiyat.html'
];
const canonicalPaths = new Map(contentPaths.map(value => [value.toLowerCase(), value]));
// The two retired .html article aliases already identify their exact successors.
// Only normalize known slugs. Other articles are resolved against posts.json.
for (const target of Object.values(aliases)) {
  if (target.startsWith('/blog/')) canonicalPaths.set(target.toLowerCase(), target);
}

function previewMode(env = process.env) {
  return env.SEO_NOINDEX === 'true' || env.NODE_ENV === 'staging';
}

function setPublicAssetCache(res, filename) {
  // HTML, editable scripts and styles retain revalidation. No immutable policy
  // is used for media because the operator may replace an existing filename.
  if (/\.(?:webp|png|jpe?g|gif|svg|ico|mp4|webm|mp3)$/i.test(filename)) {
    res.setHeader('Cache-Control', 'public, max-age=86400');
  }
}

function canonicalRedirect(req, { production = false, preview = false } = {}) {
  const read = ['GET', 'HEAD'].includes(req.method);
  let pathname = req.path;
  let query = req.originalUrl.slice(req.path.length);
  if (read) {
    const clean = pathname.replace(/\/+$/, '') || '/';
    pathname = aliases[clean.toLowerCase()] || canonicalPaths.get(clean.toLowerCase()) || pathname;
    // Express accepts trailing slashes on these dynamic routes. Remove that duplicate.
    if (/^\/blog\/[^/]+\/$/.test(pathname)) pathname = pathname.slice(0, -1);
    // Historical links used the hreflang fallback as a language choice. Remove
    // only that no-op token, keeping real language choices and raw campaign bytes.
    if (query.includes('lang=x-default') && canonicalPaths.has(pathname.toLowerCase()) &&
        new URLSearchParams(query).getAll('lang').length === 1) {
      const parts = query.slice(1).split('&').filter(part => part !== 'lang=x-default');
      query = parts.length ? '?' + parts.join('&') : '';
    }
  }
  const target = pathname + query;
  const proto = String(req.headers['x-forwarded-proto'] || req.protocol).split(',')[0].trim();
  if (production && !preview && (req.hostname !== 'www.catharei.com' || proto === 'http')) {
    return ORIGIN + target;
  }
  return target !== req.originalUrl ? target : null;
}

function registerTechnicalSeo(app, { production = false, preview = false } = {}) {
  app.use((req, res, next) => {
    if (preview) res.set('X-Robots-Tag', 'noindex, follow');
    const target = canonicalRedirect(req, { production, preview });
    if (target) return res.redirect(301, target);
    next();
  });
  // Preview pages must remain crawlable for the noindex response header to be read.
  app.get('/robots.txt', (req, res) => {
    res.type('text/plain').send('User-agent: *\nAllow: /\nDisallow: /api/\n' +
      (preview ? '' : '\nSitemap: ' + ORIGIN + '/sitemap.xml\n'));
  });
}

module.exports = { canonicalRedirect, previewMode, registerTechnicalSeo, contentPaths, setPublicAssetCache };
