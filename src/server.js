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

function resolvePublicFile(url) {
  const pathname = url.split('?')[0];
  const name = pathname === '/' ? 'index.html' : decodeURIComponent(pathname);
  if (name.includes('\0')) return null;
  const file = path.join(publicDir, name);
  return file.startsWith(publicDir + path.sep) ? file : null;
}

export const server = http.createServer((req, res) => {
  if (req.method === 'POST' && req.url.split('?')[0] === '/api/calculate') {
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
  let file;
  try {
    file = resolvePublicFile(req.url);
  } catch {
    return send(res, 400, { error: 'URL tidak valid' });
  }
  if (!file) return send(res, 403, { error: 'Dilarang' });
  fs.readFile(file, (err, data) => {
    if (err) return send(res, 404, { error: 'Tidak ditemukan' });
    send(res, 200, data, types[path.extname(file)] || 'application/octet-stream');
  });
});

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  server.listen(process.env.PORT || 3000);
}
