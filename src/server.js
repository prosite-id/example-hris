import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { calculate, CalcError } from './calc.js';

const publicDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public');
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
};

function sendJson(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(body));
}

export function createServer() {
  return http.createServer((req, res) => {
    if (req.method === 'POST' && req.url === '/api/calculate') {
      let raw = '';
      let tooLarge = false;
      req.on('data', (c) => {
        if (tooLarge) return;
        raw += c;
        if (raw.length > 1e5) {
          tooLarge = true;
          raw = '';
          res.setHeader('Connection', 'close');
          sendJson(res, 413, { error: 'Permintaan terlalu besar' });
        }
      });
      req.on('end', () => {
        if (tooLarge) return;
        try {
          const { op, a, b } = JSON.parse(raw);
          sendJson(res, 200, { result: calculate(op, a, b) });
        } catch (e) {
          const msg = e instanceof CalcError ? e.message : 'Permintaan tidak valid';
          sendJson(res, 400, { error: msg });
        }
      });
      return;
    }
    if (req.method !== 'GET') {
      res.writeHead(405);
      res.end();
      return;
    }
    const name = req.url.split('?')[0] === '/' ? '/index.html' : req.url.split('?')[0];
    const file = path.join(publicDir, path.normalize(name));
    if (!file.startsWith(publicDir + path.sep)) {
      res.writeHead(403);
      res.end();
      return;
    }
    fs.readFile(file, (err, data) => {
      if (err) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' });
      res.end(data);
    });
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = process.env.PORT || 3000;
  createServer().listen(port, () => console.log(`Kalkulator di http://localhost:${port}`));
}
