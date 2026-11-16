const {test}=require('node:test');
const assert=require('node:assert/strict');
const {auditHttp}=require('../scripts/lib/seo-http.cjs');
const origin='https://www.catharei.com';
function fake({redirect=false,broken=false,foreign=false}={}) {
 const requests=[];
 const fetch=async(url,options)=>{
  requests.push(url.href); assert.equal(options.redirect,'manual');
  let status=200,body='';
  if(url.pathname==='/robots.txt') body=`User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml`;
  else if(url.pathname==='/sitemap.xml') body=`<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${foreign?'https://outside.test/':origin+'/'}</loc></url></urlset>`;
  else if(url.pathname==='/__seo-audit-missing-page__') status=404;
  else {status=redirect?301:broken?503:200; body=`<html><head><title>Bakery</title><meta name="description" content="Sweets"><link rel="canonical" href="${origin}/"></head><body><h1>Bakery</h1></body></html>`;}
  return {status,headers:new Map(),text:async()=>body};
 };
 return {fetch,requests};
}
test('HTTP audit checks requested deployment without fetching canonical production URLs',async()=>{
 const app=fake(); const result=await auditHttp('http://127.0.0.1:3000',app.fetch);
 assert.equal(result.passed,true);assert.equal(result.pages,1);
 assert.ok(app.requests.every(url=>url.startsWith('http://127.0.0.1:3000/')));
});
test('HTTP audit fails unexpected redirects and server errors without following them',async()=>{
 for(const setting of [{redirect:true},{broken:true}]) {
  const result=await auditHttp('https://www.catharei.com',fake(setting).fetch);
  assert.equal(result.passed,false);assert.ok(result.findings.some(item=>item.code==='unexpected-status'));
 }
});
test('HTTP audit rejects credentialed inputs and never requests foreign sitemap destinations',async()=>{
 await assert.rejects(auditHttp('https://user:pass@example.test',fake().fetch));
 const app=fake({foreign:true}); const result=await auditHttp('http://127.0.0.1:3000',app.fetch);
 assert.equal(result.passed,false);assert.ok(!app.requests.some(url=>url.includes('outside.test')));
});
test('transport failures remain unverified and do not manufacture remote content defects',async()=>{
 const result=await auditHttp('https://www.catharei.com',async()=>{throw new TypeError('fetch failed');});
 assert.equal(result.passed,false);assert.equal(result.status,'incomplete');assert.equal(result.pages,0);
 assert.ok(result.findings.length>0);
 assert.ok(result.findings.every(item=>item.code==='fetch-failed'));
});
