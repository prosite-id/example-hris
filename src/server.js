import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { calculate, ValidationError } from './calc.js';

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
      let tooLarge = false;
      req.setEncoding('utf8');
      req.on('data', (c) => {
        if (tooLarge) return;
        data += c;
        if (data.length > 1e4) {
          tooLarge = true;
          data = '';
          res.setHeader('Connection', 'close');
          send(res, 413, { error: 'Body terlalu besar' });
        }
      });
      req.on('end', () => {
        if (tooLarge) return;
        let body;
        try {
          body = JSON.parse(data || '{}');
        } catch {
          return send(res, 400, { error: 'Body bukan JSON yang valid' });
        }
        if (body === null || typeof body !== 'object' || Array.isArray(body)) {
          return send(res, 400, { error: 'Body harus berupa objek JSON' });
        }
        try {
          send(res, 200, { result: calculate(body.op, body.a, body.b) });
        } catch (e) {
          if (e instanceof ValidationError) return send(res, 400, { error: e.message });
          send(res, 500, { error: 'Terjadi kesalahan pada server' });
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
