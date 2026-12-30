const fs = require('node:fs/promises');
const path = require('node:path');

// Only resize local JPEG uploads made by this storefront. Original paths, metadata
// URLs and files are never replaced. On a miss, overload or decode failure the
// existing static server remains the fallback.
function productImages(directory) {
  const cache = new Map();
  const pending = new Map();
  const limit = 12 * 1024 * 1024;
  let bytes = 0;
  let running = 0;
  const queue = [];

  async function resize(file, width, size) {
    if (running >= 2) await new Promise(resolve => queue.push(resolve));
    else running++;
    try {
      const sharp = require('sharp');
      const result = await sharp(file, { limitInputPixels: 32000000 })
        .rotate().resize({ width, withoutEnlargement: true })
        .jpeg({ quality: 82, progressive: true }).toBuffer();
      return result.length < size ? result : null;
    } finally {
      if (queue.length) queue.shift()();
      else running--;
    }
  }

  return async function serveProductImage(req, res, next) {
    if (!['GET', 'HEAD'].includes(req.method) || !['480', '960'].includes(req.query.w) ||
        !/^\/\d+-\d+\.jpe?g$/i.test(req.path) || req.headers.range) return next();
    const file = path.join(directory, req.path.slice(1));
    try {
      const stat = await fs.lstat(file);
      if (!stat.isFile() || stat.size < 120000) return next();
      const key = [req.path, stat.mtimeMs, stat.size, req.query.w].join(':');
      if (!cache.has(key)) {
        if (!pending.has(key)) {
          if (pending.size >= 16) return next();
          const task = resize(file, Number(req.query.w), stat.size).then(buffer => {
            if (!buffer || buffer.length > limit) return null;
            while (bytes + buffer.length > limit) {
              const oldest = cache.keys().next().value;
              bytes -= cache.get(oldest).length;
              cache.delete(oldest);
            }
            bytes += buffer.length;
            cache.set(key, buffer);
            return buffer;
          }).finally(() => pending.delete(key));
          pending.set(key, task);
        }
        await pending.get(key);
      }
      const buffer = cache.get(key);
      if (!buffer) return next();
      res.set('Cache-Control', 'public, max-age=86400').type('image/jpeg').send(buffer);
    } catch {
      if (!res.headersSent) return next();
    }
  };
}

module.exports = { productImages };
