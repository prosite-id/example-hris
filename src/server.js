import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { calculate } from './calc.js';

const publicDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public');
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript' };

function send(res, status, body, type = 'application/json') {
  res.writeHead(status, { 'Content-Type': type });
  res.end(typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body));
}

export const server = http.createServer((req, res) => {
  if (req.method === 'POST' && req.url === '/api/calculate') {
    let raw = '';
    req.on('data', (c) => {
      raw += c;
      if (raw.length > 1e4) req.destroy();
    });
    req.on('end', () => {
      try {
        const { a, op, b } = JSON.parse(raw);
        send(res, 200, { result: calculate(a, op, b) });
      } catch (e) {
        send(res, 400, { error: e.message });
      }
    });
    return;
  }
  if (req.method !== 'GET') return send(res, 405, { error: 'Method tidak diizinkan' });
  const name = req.url === '/' ? 'index.html' : decodeURIComponent(req.url.split('?')[0]);
  const file = path.join(publicDir, name);
  if (!file.startsWith(publicDir + path.sep)) return send(res, 403, { error: 'Dilarang' });
  fs.readFile(file, (err, data) => {
    if (err) return send(res, 404, { error: 'Tidak ditemukan' });
    send(res, 200, data, types[path.extname(file)] || 'application/octet-stream');
  });
});

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  server.listen(process.env.PORT || 3000);
}
