import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { calculate } from './calc.js';

const publicDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public');
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript' };

function send(res, status, body, type = 'application/json') {
  res.writeHead(status, { 'Content-Type': type });
  res.end(typeof body === 'string' ? body : JSON.stringify(body));
}

export function createServer() {
  return http.createServer((req, res) => {
    if (req.method === 'POST' && req.url === '/api/calculate') {
      let data = '';
      req.on('data', (c) => {
        data += c;
        if (data.length > 1e4) req.destroy();
      });
      req.on('end', () => {
        try {
          const { op, a, b } = JSON.parse(data || '{}');
          send(res, 200, { result: calculate(op, a, b) });
        } catch (e) {
          send(res, 400, { error: e.message });
        }
      });
      return;
    }
    if (req.method !== 'GET') return send(res, 405, { error: 'Method not allowed' });
    const name = req.url.split('?')[0] === '/' ? 'index.html' : req.url.split('?')[0];
    const file = path.join(publicDir, path.normalize(name));
    if (!file.startsWith(publicDir + path.sep)) return send(res, 403, { error: 'Forbidden' });
    fs.readFile(file, (err, buf) => {
      if (err) return send(res, 404, { error: 'Not found' });
      res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' });
      res.end(buf);
    });
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = process.env.PORT || 3000;
  createServer().listen(port, () => console.log(`Kalkulator di http://localhost:${port}`));
}
