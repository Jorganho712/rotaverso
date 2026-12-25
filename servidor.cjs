// Servidor local simples: node servidor.cjs  ->  http://localhost:8123
const http = require('http'), fs = require('fs'), path = require('path');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
http.createServer((q, r) => {
  let p; try { p = path.normalize(path.join(__dirname, decodeURIComponent(q.url.split('?')[0]))); } catch { r.writeHead(400); return r.end(); }
  if (p.endsWith(path.sep)) p += 'index.html'; if (!p.startsWith(__dirname + path.sep)) { r.writeHead(403); return r.end(); }
  fs.readFile(p, (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': (types[path.extname(p)] || 'application/octet-stream') + '; charset=utf-8', 'Cache-Control': 'no-store' }); r.end(e ? 'Não encontrado' : d); });
}).listen(8123, '127.0.0.1', () => console.log('Rotaverso em http://localhost:8123'));
