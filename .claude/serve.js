// Tiny local static server with clean URLs (mirrors vercel.json cleanUrls). Dev only.
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..');
const port = +process.env.PORT || 5173;
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.mp4': 'video/mp4', '.woff2': 'font/woff2', '.ico': 'image/x-icon' };
http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p.includes('..')) { res.writeHead(400); return res.end(); }
  const candidates = p.endsWith('/') ? [p + 'index.html'] : [p, p + '.html'];
  for (const c of candidates) {
    const f = path.join(root, c);
    if (f.startsWith(root) && fs.existsSync(f) && fs.statSync(f).isFile()) {
      const ext = path.extname(f);
      const compress = /\.(html|css|js|svg|json|webmanifest)$/.test(ext) && /gzip/.test(req.headers['accept-encoding'] || '');
      res.writeHead(200, Object.assign({ 'Content-Type': types[ext] || 'application/octet-stream', 'Cache-Control': 'no-cache' }, compress ? { 'Content-Encoding': 'gzip' } : {}));
      return compress ? fs.createReadStream(f).pipe(require('zlib').createGzip()).pipe(res) : fs.createReadStream(f).pipe(res);
    }
  }
  res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
  fs.createReadStream(path.join(root, '404.html')).on('error', () => res.end('404')).pipe(res);
}).listen(port, () => console.log('Serving on http://localhost:' + port));
