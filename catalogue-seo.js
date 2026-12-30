const fs = require('node:fs');
const path = require('node:path');
const { escapeHtml: e, pageEntity } = require('./seo');
const { localize: arabicProduct } = require('./menu-ar');
const media = require('./catalogue-media');
const ORIGIN = 'https://www.catharei.com';
const LUQ_PATH = '/luqaimat-qatar.html';
const BAKLAVA_PATH = '/baklava-qatar.html';

function isBaklava(product) {
  return /baklava|baklawa|بقلاوة/iu.test(`${product.name || ''} ${product.name_ar || ''}`);
}

function isLuqaimat(product) {
  return /\b(?:luqaimat|luqimat|luqaymat|lokmat|loqaimat)\b|لقيمات|لقمة\s*القاضي/iu.test(`${product.name || ''} ${product.name_ar || ''}`);
}
function imageUrl(value) {
  if (!value) return '';
  try {
    const url = new URL(String(value).startsWith('http') ? value : '/' + String(value).replace(/^\/+/, ''), ORIGIN);
    return /^https?:$/.test(url.protocol) && !/^[a-z]+:/i.test(value.replace(/^https?:/i, '')) ? url.href : '';
  } catch { return ''; }
}
function priceText(product) {
  try {
    const variants = typeof product.variants === 'string' ? JSON.parse(product.variants) : product.variants;
    if (variants) {
      const disabled = Array.isArray(variants._disabled) ? variants._disabled : [];
      const prices = ['small', 'medium', 'large'].filter(size => variants[size] !== undefined && !disabled.includes(size)).map(size => `${size[0].toUpperCase() + size.slice(1)}: ${variants[size]}`);
      if (prices.length) return prices.join(', ');
    }
  } catch { /* The menu falls back to the base price for malformed variants. */ }
  const raw = product.price;
  return raw !== null && raw !== undefined && String(raw).trim() !== '' && Number.isFinite(Number(raw)) && Number(raw) >= 0 ? `QAR ${Number(raw).toFixed(2)}` : '';
}
const CATEGORIES = {
  cakes: { label: 'Cakes', ar: 'كيك', path: '/navigation/cakes.html' },
  arabic_sweets: { label: 'Arabic Sweets', ar: 'حلويات عربية', path: '/navigation/Arabic_sweets.html' },
  oriental_sweets: { label: 'Oriental Sweets', ar: 'حلويات شرقية', path: '/navigation/oriental_sweets.html' },
  savories: { label: 'Savouries', ar: 'موالح', path: '/navigation/savories.html' },
  special_cakes: { label: 'Special Cakes', ar: 'كيك المناسبات', path: '/navigation/special_cakes.html' }
};
const BRANCHES = [
  ['Salwa Road', '/locations/al-aziziya.html'],
  ['Al Wakrah', '/locations/al-wakrah.html'],
  ['Al Kharaitiyat', '/locations/al-kharaitiyat.html']
];
// The trailing id keeps product URLs unique and stable when a name is edited.
function productPath(product) {
  const slug = String(product.name || '').normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'item';
  return `/menu/${slug}-${encodeURIComponent(product.id)}`;
}
function displayName(product) {
  const name = String(product.name || '').trim();
  return name === name.toLowerCase() ? name.replace(/\b[a-z]/g, c => c.toUpperCase()) : name;
}
function priceRange(product) {
  try {
    const variants = typeof product.variants === 'string' ? JSON.parse(product.variants) : product.variants;
    if (variants) {
      const disabled = Array.isArray(variants._disabled) ? variants._disabled : [];
      const prices = ['small', 'medium', 'large'].filter(size => !disabled.includes(size)).map(size => Number(variants[size])).filter(n => Number.isFinite(n) && n > 0);
      if (prices.length) return [Math.min(...prices), Math.max(...prices)];
    }
  } catch { /* Fall back to the base price, as the menu does. */ }
  const price = Number(product.price);
  return product.price !== null && product.price !== undefined && String(product.price).trim() !== '' && Number.isFinite(price) && price > 0 ? [price, price] : null;
}
// Do not publish the known single-letter catalogue placeholder as product copy.
function productDescription(product, arabic) {
  const value = String((arabic && product.description_ar) || product.description || '').trim();
  return value === 'T' ? '' : value;
}

function localizedPrice(product, arabic) {
  const price = priceText(product).replace(/^(Small|Medium|Large):/, 'QAR $&');
  return arabic ? price.replace(/Small/g, 'صغير').replace(/Medium/g, 'وسط').replace(/Large/g, 'كبير').replace(/QAR/g, 'ر.ق') : price;
}

function cards(products, language = 'en', categoryGrid = false) {
  return products.map(product => {
    const arabic = language === 'ar';
    const localized = arabic ? arabicProduct(product) : product;
    const name = arabic && localized.name_ar ? localized.name_ar : product.name;
    const description = productDescription(localized, arabic);
    const price = localizedPrice(product, arabic);
    const href = e(productPath(product)) + (arabic ? '?lang=ar' : '');
    const photo = `<img class="menu-item-img" loading="lazy" width="400" height="300" ${media.attributes(product.image, name)}>`;
    const details = `<h2 class="menu-item-name"><a href="${href}">${e(name || '')}</a></h2><p class="menu-item-price">${e(price)}</p><p class="menu-item-desc">${e(description || '')}</p>${!arabic && product.name_ar ? `<p lang="ar" dir="rtl">${e(product.name_ar)}</p>` : ''}`;
    const action = `<a href="${href}">${arabic ? 'عرض المنتج والطلب' : 'View product &amp; order'}</a>`;
    // Match the enhanced category grid's reserved media area before the API returns.
    const body = categoryGrid
      ? `<div class="menu-product-media">${photo}</div><div class="menu-item-info">${details}<div class="menu-item-actions">${action}</div></div>`
      : `${photo}<div class="menu-item-info"><div>${details}</div>${action}</div>`;
    return `<article class="menu-item" id="product-${e(product.id)}">${body}</article>`;
  }).join('');
}
function catalogueSchema(products, pagePath, language = 'en') {
  return { '@context': 'https://schema.org', '@type': 'ItemList', '@id': ORIGIN + pagePath + '#catalogue', itemListElement: products.map((product, i) => {
    const localized = language === 'ar' ? arabicProduct(product) : product;
    return { '@type': 'ListItem', position: i + 1, name: language === 'ar' ? localized.name_ar || product.name : product.name, url: ORIGIN + productPath(product) };
  }) };
}
function metadata(html, title, description, pagePath) {
  html = html.replace(/<title>[\s\S]*?<\/title>/i, () => `<title>${e(title)}</title>`).replace(/<link rel="canonical" href="[^"]*"\s*\/?>/, () => `<link rel="canonical" href="${ORIGIN + pagePath}">`);
  const values = { description, 'og:title': title, 'twitter:title': title, 'og:description': description, 'twitter:description': description, 'og:url': ORIGIN + pagePath };
  return html.replace(/<meta\s+(?:name|property)="([^"]+)"\s+content="[^"]*"\s*\/?>/g, (tag, key) => key in values ? tag.replace(/content="[^"]*"/, () => `content="${e(values[key])}"`) : tag);
}
// Apply the same direction as script.js before the first catalogue paint.
// Menu variants already have their own server-rendered language policy.
function catalogueDirection(html) {
  return html.replace('</head>', `<script>
    try {
      const choice = new URLSearchParams(location.search).get('lang');
      if (choice === 'ar' || (choice !== 'en' && localStorage.getItem('catharei-lang') === 'ar')) {
        document.documentElement.dir = 'rtl';
        document.documentElement.lang = 'ar';
      }
    } catch { /* Storage can be unavailable. Keep the source direction. */ }
  </script></head>`);
}

function arabicMenuLinks(html) {
  return html.replace(/(<a\b[^>]*\shref=")\/menu\.html"/g, '$1/menu.html?lang=ar"');
}

function productPage(template, product, related, arabic = false) {
  const localized = arabic ? arabicProduct(product) : product;
  const name = (arabic && localized.name_ar) || displayName(product);
  const suffix = arabic ? '?lang=ar' : '';
  const category = CATEGORIES[product.category];
  const pagePath = productPath(product);
  const image = media.photo(product.image);
  const productImage = image === media.fallback ? '' : imageUrl(image);
  const price = localizedPrice(product, arabic);
  const description = productDescription(localized, arabic);
  const where = arabic ? (category ? category.ar + ' · الدوحة، قطر' : 'الدوحة، قطر') : category ? `${category.label} · Doha, Qatar` : 'Doha, Qatar';
  const supportingLinks = isBaklava(product)
    ? '<p>Compare the <a href="/baklava-qatar.html">current baklava selection</a> or read our <a href="/blog/best-arabic-sweets-gifting">Arabic sweets gifting guide</a>.</p>'
    : isLuqaimat(product)
      ? '<p>Explore <a href="/luqaimat-qatar.html">current luqaimat portions</a> or read about <a href="/blog/history-of-luqaimat">luqaimat, its meaning and Qatar’s food traditions</a>.</p>'
      : '';
  const metaDescription = arabic
    ? `${name} في قطر. ${price ? price + '. ' : ''}اطلب من كاثاري أو تواصل مع الفرع للاستفسار عن المكونات والكميات.`
    : `${name}${description ? ` – ${description.replace(/\s+/g, ' ').slice(0, 90).replace(/\s+\S*$/, '')}` : ''}. ${price ? price.replace(/^(?!QAR)/, 'QAR ') + '. ' : ''}Order from CATHAREi Bakery & Sweets in Doha, Qatar.`;
  let html = template.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '');
  // Language is a display preference until the whole product page is translated.
  html = catalogueDirection(html);
  if (arabic) html = arabicMenuLinks(html).replace('<html lang="en" dir="ltr">', '<html lang="ar" dir="rtl">');
  html = metadata(html, arabic ? `${name} في قطر | كاثاري` : `${name} in Doha, Qatar | CATHAREi`, metaDescription, pagePath);
  const socialImage = productImage || ORIGIN + '/images/misc/Catharei_logo.webp';
  const socialAlt = productImage ? name : 'CATHAREi Bakery & Sweets logo';
  html = html.replace(/<meta\s+(?:name|property)="(?:og|twitter):image"\s+content="[^"]*"\s*\/?>/g, tag => tag.replace(/content="[^"]*"/, () => `content="${e(socialImage)}"`));
  html = html.replace(/<meta\s+(?:name|property)="(?:og|twitter):image:alt"\s+content="[^"]*"\s*\/?>/g, tag => tag.replace(/content="[^"]*"/, () => `content="${e(socialAlt)}"`));
  const variants = typeof product.variants === 'string' ? product.variants : (product.variants ? JSON.stringify(product.variants) : '');
  const main = `<main><nav class="container seo-breadcrumb" aria-label="Breadcrumb"><a href="/${suffix}">${arabic ? 'الرئيسية' : 'Home'}</a> / ${category ? `<a href="${category.path}${suffix}">${e(arabic ? category.ar : category.label)}</a> / ` : ''}${e(name)}</nav>
    <article class="container product-page" id="product-${e(product.id)}">
      <img class="product-page-img" width="560" height="700" fetchpriority="high" decoding="async" ${media.attributes(image, name, '(max-width: 680px) 94vw, 560px')}>
      <div class="product-page-info">
        <h1>${e(name)}</h1>
        <p class="product-page-where">${e(where)}</p>
        ${price ? `<p class="menu-item-price">${e(arabic ? price : price.replace(/^(?!QAR)/, 'QAR '))}</p>` : ''}
        ${description ? `<p>${e(description)}</p>` : isBaklava(product) ? `<p>${arabic ? 'اسأل الفرع عن وزن العبوة وعدد القطع ومسببات الحساسية قبل الطلب.' : 'Ask your branch about pack weight, number of pieces and allergens before ordering.'}</p>` : ''}
        ${!arabic && product.name_ar ? `<p lang="ar" dir="rtl">${e(product.name_ar)}</p>` : ''}
        <p class="product-page-actions"><button class="menu-add-button" type="button" id="product-page-add" data-id="${e(product.id)}" data-name="${e(product.name || '')}" data-price="${e(Number(product.price) || 0)}" data-image="${e(image)}" data-variants="${e(variants)}">${arabic ? 'أضف إلى السلة' : 'Add to cart'}</button> <a href="/menu.html${suffix}#product-${e(product.id)}">${arabic ? 'عرض في القائمة' : 'View on full menu'}</a></p>
      </div>
    </article>
    ${arabic ? `<section class="container seo-copy"><h2>معلومات الطلب</h2><p>للاستفسار عن المكونات ومسببات الحساسية ووقت التحضير، <a href="/contact.html?lang=ar">تواصل مع أقرب فرع</a>.</p></section>` : `
    <section class="container seo-copy"><h2>Order ${e(name)} in Doha</h2><p>Order ${e(name)} online from CATHAREi Bakery &amp; Sweets, or contact one of our branches in Qatar to ask about sizes, ingredients, allergens and preparation time: ${BRANCHES.map(([label, href]) => `<a href="${href}">${label}</a>`).join(', ')}.</p>${category ? `<p>Browse all <a href="${category.path}">${e(category.label.toLowerCase())} in Doha, Qatar</a> or the <a href="/menu.html">full menu</a>.</p>` : ''}
      <div lang="ar" dir="rtl"><h2>${e(product.name_ar || name)} في الدوحة، قطر</h2><p>اطلب ${e(product.name_ar || name)} من كاثاري للمخبوزات والحلويات عبر الموقع، أو تواصل مع أحد فروعنا في قطر للاستفسار عن الأحجام والمكونات ووقت التحضير.</p>${category ? `<a href="${category.path}">${category.ar} في قطر</a>` : ''}</div>
    </section>
    ${supportingLinks ? `<section class="container seo-copy" aria-label="Related menu and guides">${supportingLinks}</section>` : ''}
    `}
    ${related.length ? `<section class="container"><h2>${arabic ? 'أصناف أخرى' : 'More ' + e(category ? category.label.toLowerCase() : 'from our menu')}</h2><div class="menu-grid">${cards(related, arabic ? 'ar' : 'en')}</div></section>` : ''}
    <script>document.getElementById('product-page-add').addEventListener('click', function (event) { var b = this.dataset; addToCart(event, b.id, b.name, Number(b.price), b.image, b.variants); });</script>
  </main>`;
  html = html.replace(/<main>[\s\S]*?<\/main>/, () => main);
  // Size variants do not have individually selectable URLs yet. AggregateOffer
  // describes multiple offers, not size variants (Google Product guidelines).
  // Keep their visible prices, but do not advertise a fabricated single offer.
  let hasVariants = false;
  try { hasVariants = Boolean(typeof product.variants === 'string' ? JSON.parse(product.variants) : product.variants); } catch { /* Same fallback as the menu. */ }
  const range = hasVariants ? null : priceRange(product);
  const offer = !range ? undefined : { '@type': 'Offer', price: range[0].toFixed(2), priceCurrency: 'QAR', url: ORIGIN + pagePath, seller: { '@id': ORIGIN + '/#organization' } };
  const schema = [
    { '@context': 'https://schema.org', '@type': 'Product', '@id': ORIGIN + pagePath + '#product', name, url: ORIGIN + pagePath, sku: String(product.id), brand: { '@type': 'Brand', name: 'CATHAREi' }, ...(description ? { description } : {}), ...(productImage ? { image: productImage } : {}), ...(category ? { category: category.label } : {}), ...(offer ? { offers: offer } : {}) },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', '@id': ORIGIN + pagePath + '#breadcrumb', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: ORIGIN + '/' },
      ...(category ? [{ '@type': 'ListItem', position: 2, name: category.label, item: ORIGIN + category.path }] : []),
      { '@type': 'ListItem', position: category ? 3 : 2, name, item: ORIGIN + pagePath }
    ] },
    { '@context': 'https://schema.org', ...pageEntity(ORIGIN + pagePath, name, metaDescription, ORIGIN + pagePath + '#product', arabic ? 'ar-QA' : 'en-QA'), breadcrumb: { '@id': ORIGIN + pagePath + '#breadcrumb' } }
  ];
  return html.replace('</head>', () => `<script type="application/ld+json">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script></head>`);
}
function registerCatalogueSeo(app, getDb, root) {
  app.get('/sitemap.xml', (req, res) => {
    getDb().all('SELECT * FROM products WHERE active = 1 ORDER BY id', [], (err, products) => {
      if (err) return res.status(503).set('Retry-After', '300').type('text/plain').send('Sitemap temporarily unavailable');
      let xml, posts;
      try {
        xml = fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8');
        // Article URLs follow the same published records used by /blog/:slug.
        posts = JSON.parse(fs.readFileSync(path.join(root, 'posts.json'), 'utf8'));
        if (!Array.isArray(posts) || posts.some(post => !post || typeof post.slug !== 'string' || !post.slug)) throw new Error('Invalid article records');
      } catch {
        return res.status(503).set('Retry-After', '300').type('text/plain').send('Sitemap temporarily unavailable');
      }
      xml = xml.replace(/<url>\s*<loc>https:\/\/www\.catharei\.com\/blog\/[^<]*<\/loc>[\s\S]*?<\/url>/g, '');
      // Empty catalogue categories are useful navigation states, not search landing pages.
      // Include the legacy special-cakes category only if it has actual active products.
      for (const [key, category] of Object.entries(CATEGORIES)) {
        const location = ORIGIN + category.path;
        xml = xml.replace(/<url>[\s\S]*?<\/url>/g, block => block.includes(`<loc>${location}</loc>`) ? '' : block);
        if (products.some(product => product.category === key)) xml = xml.replace('</urlset>', `<url><loc>${location}</loc></url>\n</urlset>`);
      }
      const articleUrls = [...new Set(posts.map(post => ORIGIN + '/blog/' + encodeURIComponent(post.slug)))];
      xml = xml.replace('</urlset>', () => articleUrls.map(url => `<url><loc>${e(url)}</loc></url>`).join('\n') + '\n</urlset>');
      if (products.some(isBaklava)) xml = xml.replace('</urlset>', `<url><loc>${ORIGIN + BAKLAVA_PATH}</loc></url>\n</urlset>`);
      xml = xml.replace('</urlset>', `<url><loc>${ORIGIN}/menu.html?lang=ar</loc></url>\n</urlset>`);
      if (products.some(isLuqaimat)) xml = xml.replace('</urlset>', `<url><loc>${ORIGIN + LUQ_PATH}</loc></url>\n</urlset>`);
      const productUrls = products.map(product => `  <url><loc>${e(ORIGIN + productPath(product))}</loc></url>\n`).join('');
      res.type('application/xml').send(xml.replace('</urlset>', () => productUrls + '</urlset>'));
    });
  });
  app.get(['/', '/menu.html', '/navigation/:category.html', LUQ_PATH, BAKLAVA_PATH], (req, res, next) => {
    const luq = req.path === LUQ_PATH;
    const baklava = req.path === BAKLAVA_PATH;
    const file = (luq || baklava) ? 'navigation/cakes.html' : req.path === '/' ? 'index.html' : req.path.slice(1);
    if (!/^(?:(?:index|menu)\.html|navigation\/[a-zA-Z_-]+\.html)$/.test(file)) return next();
    const filename = path.join(root, file);
    if (!fs.existsSync(filename)) return next();
    let template = fs.readFileSync(filename, 'utf8');
    if (luq) {
      template = template.replace(/<main>[\s\S]*?<\/main>/, fs.readFileSync(path.join(root, 'templates/luqaimat-main.html'), 'utf8'));
      template = template.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '');
      template = metadata(template, 'Fresh Luqaimat in Qatar | CATHAREi Bakery & Sweets', 'Explore CATHAREi Luqaimat, current menu prices and our branches on Salwa Road, in Al Wakrah and Al Kharaitiyat. لقيمات طازجة في قطر.', LUQ_PATH);
      const breadcrumb = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: ORIGIN + '/' },
        { '@type': 'ListItem', position: 2, name: 'Arabic sweets', item: ORIGIN + '/navigation/Arabic_sweets.html' },
        { '@type': 'ListItem', position: 3, name: 'Luqaimat', item: ORIGIN + LUQ_PATH }
      ] };
      template = template.replace('</head>', `<script type="application/ld+json">${JSON.stringify(breadcrumb)}</script></head>`);
    }
    if (baklava) {
      template = template.replace(/<main>[\s\S]*?<\/main>/, fs.readFileSync(path.join(root, 'templates/baklava-main.html'), 'utf8'));
      template = template.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '');
      template = metadata(template, 'Baklava in Qatar | Prices & Branches | CATHAREi', 'See the current price of CATHAREi baklava in Qatar. Ask our Salwa Road, Al Wakrah or Al Kharaitiyat branch about portions, gift packaging and pickup.', BAKLAVA_PATH);
      const breadcrumb = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: ORIGIN + '/' },
        { '@type': 'ListItem', position: 2, name: 'Arabic sweets', item: ORIGIN + '/navigation/Arabic_sweets.html' },
        { '@type': 'ListItem', position: 3, name: 'Baklava', item: ORIGIN + BAKLAVA_PATH }
      ] };
      template = template.replace('</head>', () => `<script type="application/ld+json">${JSON.stringify(breadcrumb)}</script></head>`);
    }
    const grid = template.match(/<div\b[^>]*id="(?:product-grid|menu-content|luqaimat-products)"[^>]*>\s*(?:<!--[^]*?-->)?\s*<\/div>/);
    if (!grid) return next();
    if (file !== 'menu.html' && !luq && !baklava) {
      template = template.replace('<script src="/script.js">', '<script src="/catalogue-media.js"></script><script src="/menu-ar.js"></script><script src="/script.js">');
    }
    getDb().all('SELECT * FROM products WHERE active = 1 ORDER BY name', [], (err, allProducts) => {
      const all = err ? [] : allProducts;
      const hasLuq = all.some(isLuqaimat);
      const category = grid[0].match(/data-category="([^"]+)"/)?.[1];
      const products = all.filter(product => luq ? isLuqaimat(product) : baklava ? isBaklava(product) : category ? product.category === category : grid[0].includes('data-type="featured"') ? product.featured === 1 : true);
      const arabicMenu = file === 'menu.html' && req.query?.lang === 'ar';
      let content = products.length ? cards(products, req.query?.lang === 'ar' ? 'ar' : 'en', Boolean(category)) : `<p>${arabicMenu ? 'القائمة غير متاحة حالياً. يرجى التواصل مع أحد الفروع للمساعدة.' : 'Menu details are currently unavailable. Please contact a branch for assistance.'}</p>`;
      if (file === 'menu.html') content = `<div class="menu-grid">${content}</div>`;
      template = template.replace(grid[0], () => grid[0].replace('</div>', () => content + '</div>'));
      if (file !== 'menu.html') template = catalogueDirection(template);
      if (category === 'cakes' && all.some(item => item.category === 'special_cakes')) {
        template = template.replace('</main>', '<section class="container seo-copy"><p><a href="/navigation/special_cakes.html">Browse special occasion cakes · كيك المناسبات</a></p></section></main>');
      }
      if (!baklava && all.some(isBaklava) && (file === 'index.html' || file === 'menu.html' || category === 'arabic_sweets')) {
        template = template.replace('</main>', '<section class="container seo-copy"><p><a href="/baklava-qatar.html">Baklava in Qatar — products, prices and branches · بقلاوة في قطر</a></p></section></main>');
      }
      template = template.replace(/<!-- luqaimat-link -->/g, hasLuq ? '<p><a href="/luqaimat-qatar.html">Fresh Luqaimat in Qatar · لقيمات طازجة في قطر</a></p>' : '');
      if (luq && !hasLuq) template = template.replace(/<!-- availability-start -->[\s\S]*?<!-- availability-end -->/, '<p>Contact our branches for Luqaimat menu information. تواصل مع فروعنا للاستفسار عن اللقيمات.</p>');
      const searchState = file === 'menu.html' && Object.prototype.hasOwnProperty.call(req.query || {}, 'q');
      if (err || ((luq || baklava || category) && !products.length) || searchState) {
        res.set('X-Robots-Tag', 'noindex, follow');
        template = template.replace(/<meta name="robots"[^>]*>/g, '').replace('</head>', '<meta name="robots" content="noindex, follow"></head>');
      }
      if (err) res.status(503).set('Retry-After', '300');
      const languagePath = arabicMenu ? '/menu.html?lang=ar' : req.path;
      const schema = catalogueSchema(products, languagePath, arabicMenu ? 'ar' : 'en');
      if (file === 'menu.html') {
        template = template.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '');
        const collection = {
          '@context': 'https://schema.org', '@type': 'CollectionPage',
          '@id': ORIGIN + languagePath + '#webpage', url: ORIGIN + languagePath,
          name: arabicMenu ? 'قائمة الحلويات والكيك والموالح | كاثاري قطر' : 'Sweets, Cakes & Savouries Menu | CATHAREi Qatar',
          inLanguage: arabicMenu ? 'ar-QA' : 'en-QA',
          isPartOf: { '@id': ORIGIN + '/#website' },
          publisher: { '@type': 'Organization', '@id': ORIGIN + '/#organization', name: 'CATHAREi', url: ORIGIN },
          ...(products.length ? { mainEntity: { '@id': schema['@id'] } } : {})
        };
        template = template.replace('</head>', () => `<script type="application/ld+json">${JSON.stringify(collection)}</script></head>`);
      }
      // Connect category/home page entities with their server-rendered catalogue.
      if (file !== 'menu.html' && !luq && !baklava && products.length) {
        template = template.replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/g, (block, start, json, end) => {
          const data = JSON.parse(json);
          for (const node of data['@graph'] || [data]) {
            if (['WebPage', 'CollectionPage'].includes(node['@type'])) node.mainEntity = { '@id': schema['@id'] };
          }
          return start + JSON.stringify(data).replace(/</g, '\\u003c') + end;
        });
      }
      if (luq || baklava) {
        const entity = { '@context': 'https://schema.org', ...pageEntity(ORIGIN + languagePath, luq ? 'Luqaimat in Qatar' : 'Baklava in Qatar', luq ? 'Current CATHAREi luqaimat products and branch information.' : 'Current CATHAREi baklava products, prices and branch information.', products.length ? schema['@id'] : null), '@type': 'CollectionPage' };
        template = template.replace('</head>', () => `<script type="application/ld+json">${JSON.stringify(entity)}</script></head>`);
      }
      const json = JSON.stringify(schema).replace(/</g, '\\u003c');
      if (products.length) template = template.replace('</head>', () => `<script id="catalogue-schema" type="application/ld+json">${json}</script></head>`);
      if (arabicMenu) {
        template = metadata(template, 'قائمة الحلويات والكيك والموالح | كاثاري قطر', 'تصفح قائمة كاثاري للحلويات العربية والشرقية والكيك والموالح في قطر، واختر أصنافك المفضلة وتواصل مع أقرب فرع.', '/menu.html?lang=ar');
        template = template.replace('<html lang="en">', '<html lang="ar" dir="rtl">')
          .replace('<span>Explore</span><em>our menu</em>', '<span>اكتشف</span><em>قائمتنا</em>')
          .replace('>Enter the collection</span>', '>تصفح التشكيلة</span>')
          .replace('>CATHAREi · The edible collection</p>', '>كاثاري · تشكيلة المذاق</p>')
          .replace('>Skip to menu</a>', '>انتقل إلى القائمة</a>')
          .replace('>Search menu</span>', '>ابحث في القائمة</span>')
          .replace('placeholder="Search menu…"', 'placeholder="ابحث في القائمة…"')
          .replace('>The complete collection</p>', '>التشكيلة الكاملة</p>')
          .replace('>All creations</span>', '>كل الأصناف</span>')
          .replace('>No creations match your search.</p>', '>لا توجد أصناف تطابق بحثك.</p>')
          .replace('Discover our full collection of premium treats, from traditional Arabic sweets to modern designer cakes. Handcrafted daily in Doha.', 'اكتشف تشكيلتنا الكاملة من الحلويات العربية والكيك العصري، المحضرة يومياً في الدوحة.')
          .replace('From delicate Arabic sweets to celebration cakes and savouries, each piece is made to turn sharing into an occasion.', 'من الحلويات العربية إلى كيك المناسبات والموالح، أصناف تضيف لمسة مميزة إلى كل لقاء.');
      }
      if (file === 'menu.html' && !luq && !baklava) {
        template = template.replace('</head>', `<link rel="alternate" hreflang="en-QA" href="${ORIGIN}/menu.html"><link rel="alternate" hreflang="ar-QA" href="${ORIGIN}/menu.html?lang=ar"><link rel="alternate" hreflang="x-default" href="${ORIGIN}/menu.html"></head>`);
        template = template.replace(/<button class="dropdown-item" id="lang-(en|ar)"[^>]*>(.*?)<\/button>/g, (tag, lang, label) => `<a class="dropdown-item" id="lang-${lang}" href="/menu.html?lang=${lang}">${label}</a>`);
      }
      res.send(req.query?.lang === 'ar' ? arabicMenuLinks(template) : template);
    });
  });
  app.get('/menu/:slug', (req, res, next) => {
    const id = req.params.slug.match(/-(\d+)$/)?.[1];
    if (!id) return next();
    getDb().all('SELECT * FROM products WHERE active = 1 ORDER BY name', [], (err, products) => {
      if (err) return res.status(503).set('Retry-After', '300').set('X-Robots-Tag', 'noindex, follow').type('text/plain').send('Menu temporarily unavailable. Please try again shortly.');
      const product = products.find(p => String(p.id) === id);
      if (!product) return next();
      const canonical = productPath(product);
      if (req.path !== canonical) return res.redirect(301, canonical + req.originalUrl.slice(req.path.length));
      const related = products.filter(p => p.category === product.category && p.id !== product.id).slice(0, 6);
      res.send(productPage(fs.readFileSync(path.join(root, 'navigation/cakes.html'), 'utf8'), product, related, req.query?.lang === 'ar'));
    });
  });
}
module.exports = { registerCatalogueSeo, isLuqaimat, isBaklava, imageUrl, priceText, cards, catalogueSchema, productPath };
