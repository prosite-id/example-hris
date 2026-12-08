import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { calculate } from './calc.js';

const publicDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public');
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript' };

function send(res, status, body, type = 'application/json') {
  res.writeHead(status, { 'Content-Type': type, 'X-Content-Type-Options': 'nosniff' });
  res.end(typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body));
}

const MAX_BODY = 1024;

function handleCalculate(req, res) {
  if (!/^application\/json\b/i.test(req.headers['content-type'] || '')) {
    return send(res, 415, { error: 'Content-Type harus application/json' });
  }
  let data = '';
  let size = 0;
  let tooLarge = false;
  req.setEncoding('utf8');
  req.on('error', () => {});
  req.on('data', (chunk) => {
    if (tooLarge) return;
    size += Buffer.byteLength(chunk);
    if (size > MAX_BODY) {
      tooLarge = true;
      res.setHeader('Connection', 'close');
      send(res, 413, { error: 'Body terlalu besar' });
      res.on('finish', () => req.destroy());
      return;
    }
    data += chunk;
  });
  req.on('end', () => {
    if (tooLarge) return;
    try {
      const body = JSON.parse(data);
      if (body === null || typeof body !== 'object' || Array.isArray(body)) {
        throw new Error('Body harus berupa objek JSON');
      }
      send(res, 200, { result: calculate(body.a, body.op, body.b) });
    } catch (e) {
      const msg = e instanceof SyntaxError ? 'JSON tidak valid' : e.message;
      send(res, 400, { error: msg });
    }
  });
}

export function createServer() {
  return http.createServer((req, res) => {
    if (req.method === 'POST' && req.url === '/api/calculate') {
      return handleCalculate(req, res);
    }
    if (req.method !== 'GET') return send(res, 405, { error: 'Method not allowed' });
    const urlPath = req.url.split('?')[0];
    const name = urlPath === '/' ? 'index.html' : urlPath;
    const file = path.join(publicDir, path.normalize(name));
    if (!file.startsWith(publicDir + path.sep)) return send(res, 403, { error: 'Forbidden' });
    fs.readFile(file, (err, buf) => {
      if (err) return send(res, 404, { error: 'Not found' });
      send(res, 200, buf, types[path.extname(file)] || 'application/octet-stream');
    });
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = process.env.PORT || 3000;
  createServer().listen(port, () => console.log(`http://localhost:${port}`));
}
