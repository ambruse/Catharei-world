// Local/on-demand gate. Never starts a server, changes catalogue data or schedules jobs.
const fs=require('node:fs');
const path=require('node:path');
const {spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'..');
const args=process.argv.slice(2);
if(args.some(arg=>arg!=='--tests-only')) {console.error('Usage: node scripts/check-seo.cjs [--tests-only]');process.exitCode=2;}
else {
 const checks=[];
 function run(name, commandArgs) {
  const result=spawnSync(process.execPath,commandArgs,{cwd:root,stdio:'inherit'});
  const exitCode=result.status??2;
  checks.push({name,exitCode,...(result.error?{error:result.error.message}:{})});
 }
 const tests=fs.readdirSync(path.join(root,'tests')).filter(file=>file.endsWith('.test.js') && file!=='seo.test.js').sort().map(file=>'tests/'+file);
 if(!args.includes('--tests-only')) {
  for(const file of ['server.js','script.js','menu.js','menu-ar.js','seo.js','catalogue-seo.js','technical-seo.js','scripts/audit-seo.cjs','scripts/audit-seo-http.cjs','scripts/check-seo.cjs','scripts/lib/seo-quality.cjs','scripts/lib/seo-http.cjs']) run('Syntax: '+file,['--check',file]);
 }
 run('Offline tests',['--test',...tests]);
 if(!args.includes('--tests-only')) {
  run('Catalogue/source audit',['scripts/audit-seo.cjs']);
  const report={generatedAt:new Date().toISOString(),passed:checks.every(check=>check.exitCode===0),checks,excluded:['tests/seo.test.js requires a listening server; run npm test in a permitted environment','HTTP crawl is opt-in via npm run audit:seo:http -- --base-url URL','Google account and real-user measurements require external evidence']};
  fs.mkdirSync(path.join(root,'docs/seo'),{recursive:true});
  fs.writeFileSync(path.join(root,'docs/seo/CHECK-RESULTS.json'),JSON.stringify(report,null,2)+'\n');
 }
 if(checks.some(check=>check.exitCode!==0)) process.exitCode=1;
}
