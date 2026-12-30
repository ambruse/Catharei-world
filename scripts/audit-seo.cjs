// Source and route-handler audit. Express/network/browser checks run separately.
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { registerCatalogueSeo, productPath } = require('../catalogue-seo');
const { inspectDocument, duplicateTitles, inspectSitemap, ORIGIN } = require('./lib/seo-quality.cjs');
const { contentPaths } = require('../technical-seo');
const { auditOptions, readSnapshot, catalogueFindings } = require('./lib/seo-catalogue.cjs');
const { out, catalogue, sitemap: publishedSitemap } = auditOptions(process.argv.slice(2));
const root = path.resolve(__dirname, '..');
const dbPath = path.join(root, 'database.sqlite');
const snapshot = catalogue && readSnapshot(catalogue, publishedSitemap);
const products = snapshot ? snapshot.products : JSON.parse(execFileSync('python3', ['-c', 'import sqlite3,json,sys; db=sqlite3.connect("file:"+sys.argv[1]+"?mode=ro",uri=True); db.row_factory=sqlite3.Row; print(json.dumps([dict(r) for r in db.execute("SELECT * FROM products WHERE active=1 ORDER BY id")])); db.close()', dbPath], { encoding: 'utf8' }));
// Mirror the two ORDER BY clauses used by the real handlers. The public
// endpoint and the local fixture database do not guarantee the same order.
const byId = [...products].sort((a, b) => a.id - b.id);
const byName = [...products].sort((a, b) => Buffer.compare(Buffer.from(a.name || ''), Buffer.from(b.name || '')) || a.id - b.id);
const handlers=[];
registerCatalogueSeo({get:(routes,handler)=>handlers.push({routes,handler})}, () => ({
  all(sql, params, callback) {
    callback(null, /ORDER BY name/i.test(sql) ? byName : byId);
  }
}), root);
const sitemap=fs.readFileSync(path.join(root,'sitemap.xml'),'utf8');
const urls=[...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>new URL(m[1]).pathname).filter(url=>!url.startsWith('/blog'));
urls.push('/menu.html?lang=ar','/baklava-qatar.html','/luqaimat-qatar.html',...products.map(productPath));
// Reachable legacy category omitted from the sitemap still needs metadata review.
urls.push('/navigation/special_cakes.html');
urls.push(...contentPaths.filter(url => url !== '/blog'));
const rows=[]; const failures=[]; const social=[]; const documents = new Map();
const responses = new Map();
const plain=s=>s.replace(/<[^>]*>/g,'').replace(/\s+/g,' ').trim();
function schemaTypes(html) {
 const types = new Set();
 function visit(value) {
  if (!value || typeof value !== 'object') return;
  if (value['@type']) types.add(value['@type']);
  Object.values(value).forEach(child => Array.isArray(child) ? child.forEach(visit) : visit(child));
 }
 for (const match of html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
  try { visit(JSON.parse(match[1])); } catch { /* Reported by inspectDocument without aborting the inventory. */ }
 }
 return [...types].join(', ');
}
function inspectSocial(url, html) {
 const values = Object.fromEntries([...html.matchAll(/<meta (?:name|property)="([^"]+)" content="([^"]*)"/g)].map(match => [match[1], match[2]]));
 for (const name of ['og:title','og:description','og:url','og:image','og:image:alt','twitter:card','twitter:title','twitter:description','twitter:image','twitter:image:alt']) {
  if (!values[name]) failures.push(url + ' missing ' + name);
 }
 const canonical = html.match(/<link rel="canonical" href="([^"]*)"/)?.[1];
 if (values['og:url'] !== canonical) failures.push(url + ' sharing URL differs from canonical');
 social.push({url,image:values['og:image'],alt:values['og:image:alt'],card:values['twitter:card']});
}
for(const url of new Set(urls)){
 const parsed=new URL(url,'https://www.catharei.com');
 const match=handlers.find(({routes})=>Array.isArray(routes)?routes.includes(parsed.pathname)||(routes.includes('/navigation/:category.html')&&parsed.pathname.startsWith('/navigation/')):routes==='/menu/:slug'&&parsed.pathname.startsWith('/menu/'));
 let html=''; let headers={}; let status=200;
 try {
 if(match){
  const res={set(k,v){headers[k]=v;return this},status(code){status=code;return this},type(){return this},redirect(code,target){status=code;headers.Location=target;return this},send(body){html=body;return this}};
  match.handler({path:parsed.pathname,originalUrl:url,query:Object.fromEntries(parsed.searchParams),params:{slug:parsed.pathname.split('/').pop()}},res,()=>{status=404;});
 } else html=fs.readFileSync(path.join(root,parsed.pathname==='/'?'index.html':parsed.pathname.slice(1)),'utf8');
 } catch (error) {
  status=0;
  failures.push(url+' source/handler rendering failed: '+error.name);
 }
 const title=html.match(/<title>(.*?)<\/title>/s)?.[1]||'';
 const description=html.match(/<meta name="description" content="([^"]*)"/)?.[1]||'';
 const canonical=html.match(/<link rel="canonical" href="([^"]*)"/)?.[1]||'';
 const h1=[...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/g)].map(m=>plain(m[1]));
 const types=new Set();
 function collect(value){if(!value||typeof value!=='object')return;if(value['@type'])types.add(value['@type']);for(const child of Object.values(value))if(typeof child==='object')Array.isArray(child)?child.forEach(collect):collect(child);}
 for(const m of html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)){try{collect(JSON.parse(m[1]));}catch{failures.push(url+' invalid JSON-LD')}}
 if(!title||!description||!canonical||h1.length!==1)failures.push(url+' missing or invalid metadata/H1');
 inspectSocial(url, html);
 documents.set(url, html);
 responses.set(url, {headers, status});
 rows.push({url,title,description,canonical,h1:h1.join(' / '),schema:[...types].join(', '),robots:headers['X-Robots-Tag']||'indexable source'});
}
// Blog routes use the title/body from posts.json in server.js.
const blogTemplate=fs.readFileSync(path.join(root,'blog.html'),'utf8');
inspectSocial('/blog', blogTemplate);
documents.set('/blog', blogTemplate);
rows.push({url:'/blog',title:blogTemplate.match(/<title>(.*?)<\/title>/s)?.[1],description:blogTemplate.match(/<meta name="description" content="([^"]*)"/)?.[1],canonical:'https://www.catharei.com/blog',h1:plain(blogTemplate.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1]||''),schema:schemaTypes(blogTemplate),robots:'indexable source'});
for(const post of JSON.parse(fs.readFileSync(path.join(root,'posts.json'),'utf8'))){
 const html=require('../seo').postMetadata(blogTemplate,post);
 inspectSocial('/blog/'+post.slug, html);
 documents.set('/blog/'+post.slug, html.replace(/<main[\s\S]*?<\/main>/i, () => '<main><h1>' + require('../seo').escapeHtml(post.title) + '</h1><a href="/blog">Back to Blog Feed</a>' + post.body + '</main>'));
 rows.push({url:'/blog/'+post.slug,title:post.title+' | CATHAREi',description:post.desc,canonical:'https://www.catharei.com/blog/'+post.slug,h1:post.title,schema:schemaTypes(html),robots:'indexable source'});
}

const cell=value=>String(value).replace(/\|/g,'\\|').replace(/\n/g,' ');
const { canonicalRedirect } = require('../technical-seo');
const qualityPages = [...documents].map(([url, html]) => inspectDocument({url, html, ...responses.get(url)}));
const findings = [...catalogueFindings(products), ...qualityPages.flatMap(page => page.findings), ...duplicateTitles(qualityPages)];
// Exercise the real sitemap handler against the same read-only catalogue snapshot.
let sitemapBody = '', sitemapStatus = 200;
const sitemapResponse = {status(code){sitemapStatus=code;return this},set(){return this},type(){return this},send(body){sitemapBody=body;return this}};
handlers.find(item => item.routes === '/sitemap.xml').handler({}, sitemapResponse);
try {
 execFileSync('python3', ['-c', 'import sys,xml.etree.ElementTree as E; E.fromstring(sys.stdin.read())'], {input:sitemapBody, stdio:['pipe','pipe','pipe']});
} catch { findings.push({url:'/sitemap.xml',code:'sitemap-xml',detail:'Sitemap is not well-formed XML'}); }
const sitemapQuality = inspectSitemap({status:sitemapStatus, xml:sitemapBody, pages:qualityPages});
findings.push(...sitemapQuality.findings);
for (const row of rows) {
 const page = qualityPages.find(page => page.url === row.url);
 row.robots = page.noindex ? 'noindex' : 'indexable source';
}
const links = new Map(); const unresolved = [];
for (const [url, html] of documents) {
 const destinations = new Set();
 const content = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
 for (const match of content.matchAll(/<a\b[^>]*href="([^"]+)"/gi)) {
  let dest;
  try { dest = new URL(match[1].replace(/&amp;/g, '&'), ORIGIN + url); }
  catch { continue; } // The quality inspector records the invalid link.
  if (dest.origin !== 'https://www.catharei.com') continue;
  const destination = dest.pathname + (dest.pathname === '/menu.html' && dest.searchParams.get('lang') === 'ar' ? '?lang=ar' : '');
  const normalized = canonicalRedirect({ method: 'GET', path: dest.pathname, originalUrl: destination, protocol: 'https', hostname: dest.hostname, headers: {} }) || destination;
  if (documents.has(normalized)) destinations.add(normalized);
  else {
   try {
    const file = path.resolve(root, '.' + decodeURIComponent(dest.pathname));
    // Existing source files only count if they are public assets or utility pages.
    const allowed = /^\/(?:images\/|favicon|(?:admin|checkout|login|register|order-status)\.html$|navigation\/cart\.html$)/.test(dest.pathname);
    if (!allowed || !file.startsWith(root + path.sep) || !fs.existsSync(file)) unresolved.push({source:url, destination});
   } catch { unresolved.push({source:url, destination}); }
  }
 }
 links.set(url, destinations);
}
const depth = new Map([['/', 0]]); const queue = ['/'];
for (let i = 0; i < queue.length; i++) {
 for (const target of links.get(queue[i]) || []) if (!depth.has(target)) { depth.set(target, depth.get(queue[i]) + 1); queue.push(target); }
}
const indexable = rows.filter(row => !row.robots.includes('noindex'));
const orphans = indexable.filter(row => !depth.has(row.url)).map(row => row.url);
if (orphans.length) failures.push('Indexable source routes unreachable from home: ' + orphans.join(', '));
if (unresolved.length) failures.push('Unresolved internal source destinations: ' + JSON.stringify(unresolved));
findings.push(...orphans.map(url => ({url,code:'orphan',detail:'Unreachable from homepage HTML links'})));
findings.push(...unresolved.map(item => ({url:item.source,code:'internal-destination',detail:item.destination})));
for (const finding of findings) if (finding.severity !== 'warning') failures.push(`${finding.url} [${finding.code}] ${finding.detail}`);
fs.writeFileSync(path.join(out,'INTERNAL-LINKS.md'),'# Internal link inventory\n\nSource/handler graph using the selected catalogue snapshot. Depth counts HTML anchor hops from the homepage, including navigation and footer links. This is not a live HTTP crawl. Fragment targets and external destinations are not validated.\n\n'+`Indexable routes: ${indexable.length}. Unreachable indexable routes: ${orphans.length}. Unresolved source destinations: ${unresolved.length}.\n\n`+'| URL | Homepage depth | Outgoing content destinations |\n| --- | --- | --- |\n'+rows.map(row=>'| '+[row.url,depth.get(row.url) ?? 'Unreachable',[...(links.get(row.url)||[])].join(', ')].map(cell).join(' | ')+' |').join('\n')+'\n');
fs.writeFileSync(path.join(out,'SOCIAL-METADATA.md'),'# Social metadata inventory\n\nGenerated from source templates and catalogue/article metadata output. All listed pages are checked for Open Graph and Twitter/X titles, descriptions, image descriptions and sharing URL agreement with the canonical. Actual platform previews are NOT VERIFIED.\n\n| URL | Image | Image description | Card |\n| --- | --- | --- | --- |\n'+social.map(row=>'| '+[row.url,row.image,row.alt,row.card].map(cell).join(' | ')+' |').join('\n')+'\n');
fs.writeFileSync(path.join(out,'METADATA-INVENTORY.md'),'# Metadata inventory\n\nGenerated from current templates and real catalogue handlers using the selected catalogue snapshot. Blog article metadata is covered by seo.js and posts.json. Live deployment and Google indexing are NOT VERIFIED.\n\n| URL | Title | Description | Canonical | H1 | Robots |\n| --- | --- | --- | --- | --- | --- |\n'+rows.map(r=>'| '+[r.url,r.title,r.description,r.canonical,r.h1,r.robots].map(cell).join(' | ')+' |').join('\n')+'\n');
fs.writeFileSync(path.join(out,'STRUCTURED-DATA.md'),'# Structured data inventory\n\nJSON syntax checked in actual generated HTML. Types listed include nested entities. Google Rich Results Test and eligibility are NOT VERIFIED. Variant offers remain omitted when no individually selectable variant URL exists.\n\n| URL | Types |\n| --- | --- |\n'+rows.map(r=>`| ${r.url} | ${r.schema} |`).join('\n')+'\n');
const report = {generatedAt:new Date().toISOString(),mode:'source-and-handler',catalogue:snapshot?.evidence || {source:'local-sqlite',products:products.length},origin:ORIGIN,pages:rows.length,sitemap:{status:sitemapStatus,urls:sitemapQuality.locations.length},linkGraph:{indexable:indexable.length,orphans:orphans.length,unresolved:unresolved.length},findings,failures:[...new Set(failures)],limitations:['Not a live HTTP or browser crawl','HTML checks use repository tag conventions','Empty alt attributes are allowed for decorative images; semantic accuracy requires review','Article body assembly is a source projection; integration tests cover actual server routing','No Google indexing, rich-result eligibility, analytics or field performance verification']};
fs.writeFileSync(path.join(out,'AUDIT-RESULTS.json'), JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({out,catalogue:report.catalogue,pages:report.pages,sitemap:report.sitemap,warnings:findings.filter(f=>f.severity==='warning').length,failures:report.failures},null,2));
if(failures.length)process.exitCode=1;
