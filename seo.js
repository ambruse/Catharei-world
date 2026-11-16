const ORIGIN = 'https://www.catharei.com';

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
}

function pageEntity(url, name, description, mainEntity, language = 'en-QA') {
  return {
    '@type': 'WebPage', '@id': url + '#webpage', url, name, description,
    inLanguage: language, isPartOf: { '@id': ORIGIN + '/#website' },
    publisher: { '@id': ORIGIN + '/#organization' },
    ...(mainEntity ? { mainEntity: { '@id': mainEntity } } : {})
  };
}

function postMetadata(template, post) {
  const url = `${ORIGIN}/blog/${encodeURIComponent(post.slug)}`;
  const image = new URL(post.cover, ORIGIN).href;
  let html = template.replace(/<title>[\s\S]*?<\/title>/i, () => `<title>${escapeHtml(post.title)} | CATHAREi</title>`);
  const values = { description: post.desc, 'og:title': post.title, 'og:description': post.desc, 'og:url': url, 'og:type': 'article', 'og:image': image, 'og:image:alt': post.title, 'twitter:title': post.title, 'twitter:description': post.desc, 'twitter:image': image, 'twitter:image:alt': post.title };
  html = html.replace(/<meta\s+(?:name|property)="([^"]+)"\s+content="[^"]*"\s*\/?>/g, (tag, key) => key in values ? tag.replace(/content="[^"]*"/, () => `content="${escapeHtml(values[key])}"`) : tag);
  html = html.replace(/<link rel="canonical" href="[^"]*"\s*\/?>/, () => `<link rel="canonical" href="${url}">`);
  // The feed's schema does not describe an individual article.
  html = html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '');
  const schema = { '@context': 'https://schema.org', '@type': 'BlogPosting', '@id': url + '#article', headline: post.title, description: post.desc, image, datePublished: post.date, mainEntityOfPage: { '@id': url + '#webpage' }, isPartOf: { '@id': ORIGIN + '/blog#blog' }, author: { '@type': 'Organization', '@id': ORIGIN + '/#organization', name: 'CATHAREi', url: ORIGIN + '/' }, publisher: { '@type': 'Organization', '@id': ORIGIN + '/#organization', name: 'CATHAREi', logo: { '@type': 'ImageObject', '@id': ORIGIN + '/#logo', url: `${ORIGIN}/images/misc/Catharei_logo.webp` } } };
  if (post.modified) schema.dateModified = post.modified;
  const breadcrumb = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', '@id': url + '#breadcrumb', itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: ORIGIN + '/' },
    { '@type': 'ListItem', position: 2, name: 'Blog', item: ORIGIN + '/blog' },
    { '@type': 'ListItem', position: 3, name: post.title, item: url }
  ] };
  const webpage = { '@context': 'https://schema.org', ...pageEntity(url, post.title, post.desc, schema['@id']), breadcrumb: { '@id': breadcrumb['@id'] } };
  return html.replace('</head>', () => [schema, breadcrumb, webpage].map(entity => `<script type="application/ld+json">${JSON.stringify(entity).replace(/</g, '\\u003c')}</script>`).join('\n') + '\n</head>');
}

module.exports = { escapeHtml, postMetadata, pageEntity };
