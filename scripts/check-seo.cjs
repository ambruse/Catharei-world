// Local/on-demand gate. Never starts a server, changes catalogue data or schedules jobs.
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const root = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
const testsOnly = args.length === 1 && args[0] === '--tests-only';
const options = testsOnly ? null : require('./lib/seo-catalogue.cjs').auditOptions(args);
const checks = [];

function run(name, commandArgs) {
  const result = spawnSync(process.execPath, commandArgs, { cwd: root, stdio: 'inherit' });
  checks.push({ name, exitCode: result.status ?? 2, ...(result.error ? { error: result.error.message } : {}) });
}

if (!testsOnly) {
  const files = [
    'server.js', 'script.js', 'menu.js', 'menu-ar.js', 'seo.js', 'catalogue-seo.js', 'technical-seo.js',
    'product-images.js', 'catalogue-media.js',
    'scripts/audit-seo.cjs', 'scripts/audit-seo-http.cjs', 'scripts/check-seo.cjs',
    'scripts/lib/seo-quality.cjs', 'scripts/lib/seo-catalogue.cjs', 'scripts/lib/seo-http.cjs'
  ];
  for (const file of files) run('Syntax: ' + file, ['--check', file]);
}
const tests = fs.readdirSync(path.join(root, 'tests'))
  .filter(file => file.endsWith('.test.js') && file !== 'seo.test.js')
  .sort().map(file => 'tests/' + file);
run('Offline tests', ['--test', ...tests]);

if (!testsOnly) {
  const auditArgs = ['scripts/audit-seo.cjs', '--output-dir', options.out];
  if (options.catalogue) auditArgs.push('--catalogue', path.resolve(options.catalogue), '--sitemap', path.resolve(options.sitemap));
  run('Catalogue/source audit', auditArgs);
  const report = {
    generatedAt: new Date().toISOString(),
    catalogue: options.catalogue ? 'offline-public-snapshot' : 'local-sqlite',
    passed: checks.every(check => check.exitCode === 0),
    checks,
    excluded: [
      'tests/seo.test.js requires a listening server; run npm test in a permitted environment',
      'HTTP crawl is opt-in via npm run audit:seo:http -- --base-url URL',
      'Google account and real-user measurements require external evidence'
    ]
  };
  console.log('SEO report directory', options.out);
  fs.writeFileSync(path.join(options.out, 'CHECK-RESULTS.json'), JSON.stringify(report, null, 2) + '\n');
}
if (checks.some(check => check.exitCode !== 0)) process.exitCode = 1;
