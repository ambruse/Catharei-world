const {auditHttp}=require('./lib/seo-http.cjs');
const args=process.argv.slice(2);
if(args.length!==2 || args[0]!=='--base-url') {
 console.error('Usage: node scripts/audit-seo-http.cjs --base-url http://127.0.0.1:3000');
 process.exitCode=2;
} else {
 auditHttp(args[1]).then(report=>{console.log(JSON.stringify(report,null,2)); if(!report.passed) process.exitCode=1;})
 .catch(error=>{console.error(error.message);process.exitCode=2;});
}
