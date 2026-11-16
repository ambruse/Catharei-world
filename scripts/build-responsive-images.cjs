// Rebuild only the five existing homepage editorial photographs; originals are retained.
const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');
const root = path.resolve(__dirname, '..');
const filenames = [
  '1775115029250-903191392.webp', '1775125327728-831885018.webp',
  '1775125336887-558730937.webp', '1775138850586-203824645.webp',
  '1775146563418-538236780.webp'
];
async function main() {
  const output = path.join(root, 'images/responsive');
  fs.mkdirSync(output, { recursive: true });
  const manifest = {};
  for (const file of filenames) {
    const source = path.join(root, 'images/products', file);
    const metadata = await sharp(source).metadata();
    const variants = [];
    for (const width of [640, 960]) {
      const name = file.replace('.webp', `-${width}.webp`);
      const result = await sharp(source).resize({ width, withoutEnlargement: true }).webp({ quality: 82 }).toFile(path.join(output, name));
      variants.push({ url: '/images/responsive/' + name, width: result.width, height: result.height, bytes: result.size });
    }
    manifest['/images/products/' + file] = { width: metadata.width, height: metadata.height, bytes: fs.statSync(source).size, variants };
  }
  fs.writeFileSync(path.join(output, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
  console.log(JSON.stringify({ originals: filenames.length, variants: filenames.length * 2, originalBytes: Object.values(manifest).reduce((n, item) => n + item.bytes, 0), candidate640Bytes: Object.values(manifest).reduce((n, item) => n + item.variants[0].bytes, 0) }));
}
main().catch(error => { console.error(error); process.exitCode = 1; });
