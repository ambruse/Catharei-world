const {ORIGIN, decode, inspectDocument, duplicateTitles, inspectSitemap} = require('./seo-quality.cjs');
// Read-only, manual-redirect checks; dependency injection keeps tests offline.
async function auditHttp(baseUrl, fetchImpl = fetch) {
 const base = new URL(baseUrl);
 if (!['http:', 'https:'].includes(base.protocol) || base.username || base.password || base.search || base.hash || base.pathname !== '/') throw new Error('Use an HTTP(S) origin without credentials, path or query');
 const findings = [], pages = [];
 async function read(route) {
  try {
   const response = await fetchImpl(new URL(route, base), {redirect:'manual', signal:AbortSignal.timeout(10000)});
   return {status:response.status, headers:Object.fromEntries(response.headers), body:await response.text()};
  } catch (error) {
   findings.push({url:route,code:'fetch-failed',detail:error.name});
   return {status:0,headers:{},body:''};
  }
 }
 const robots=await read('/robots.txt');
 if (robots.status && (robots.status!==200 || !/Sitemap:\s*https:\/\/www\.catharei\.com\/sitemap\.xml/i.test(robots.body) || /Disallow:\s*\/\s*$/im.test(robots.body))) findings.push({url:'/robots.txt',code:'robots-response',detail:'Expected production robots with sitemap and no site-wide block'});
 const sitemap=await read('/sitemap.xml');
 const urls=[...new Set([...sitemap.body.matchAll(/<loc>([^<]*)<\/loc>/g)].map(match=>decode(match[1].trim())))];
 const unavailable = new Set();
 if(urls.length>1000) throw new Error('Sitemap exceeds this small-site audit limit of 1000 URLs; review before crawling');
 for (const location of urls) {
  let parsed;
  try { parsed=new URL(location); } catch { continue; }
  if(parsed.origin!==ORIGIN) continue; // Never fetch an arbitrary host supplied in XML.
  const route=parsed.pathname+parsed.search;
  const response=await read(route);
  if (!response.status) { unavailable.add(location); continue; }
  pages.push(inspectDocument({url:route,html:response.body,status:response.status,headers:response.headers}));
 }
 findings.push(...pages.flatMap(page=>page.findings),...duplicateTitles(pages));
 if (sitemap.status) findings.push(...inspectSitemap({status:sitemap.status,xml:sitemap.body,pages}).findings.filter(item => !(item.code === 'sitemap-destination' && [...unavailable].some(url => item.detail.endsWith(': ' + url)))));
 const missing=await read('/__seo-audit-missing-page__');
 if(missing.status && missing.status!==404) findings.push({url:'/__seo-audit-missing-page__',code:'missing-page-status',detail:`Expected 404, received ${missing.status}`});
 return {generatedAt:new Date().toISOString(),mode:'http',baseUrl:base.origin,pages:pages.length,status:findings.some(item=>item.code==='fetch-failed')?'incomplete':'completed',findings,passed:findings.every(item=>item.severity==='warning'),limitations:['No JavaScript rendering or interaction checks','No Search Console indexing or Google rich-result validation','No field performance measurements','A failed fetch does not establish a defect in the remote response or its contents','Existing independent route tests cover legacy redirect mappings']};
}
module.exports={auditHttp};
