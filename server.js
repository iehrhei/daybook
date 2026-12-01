const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const handler = require('./api/brief');
const root = __dirname;
const mime = { '.html': 'text/html; charset=utf-8', '.json': 'application/json; charset=utf-8', '.js': 'text/javascript; charset=utf-8' };
http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname === '/api/brief') {
    const out = { headers: {}, setHeader(k, v) { this.headers[k] = v; }, status(code) { res.statusCode = code; return this; }, json(body) { res.writeHead(res.statusCode || 200, { ...this.headers, 'Content-Type': 'application/json; charset=utf-8' }); res.end(JSON.stringify(body)); } };
    let body = {};
    if (req.method === 'POST') {
      const chunks = [];
      for await (const chunk of req) chunks.push(chunk);
      try { body = JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch { body = {}; }
    }
    await handler({ query: Object.fromEntries(url.searchParams), body }, out);
    return;
  }
  const requested = url.pathname === '/' ? 'index.html' : decodeURIComponent(url.pathname.slice(1));
  const file = path.resolve(root, requested);
  if (!file.startsWith(root + path.sep)) { res.writeHead(403).end(); return; }
  fs.readFile(file, (error, data) => {
    if (error) { res.writeHead(404).end('Not found'); return; }
    res.writeHead(200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream' }); res.end(data);
  });
}).listen(process.env.PORT || 3000, () => console.log(`Daybook ready at http://localhost:${process.env.PORT || 3000}`));
