import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { calculate } from './calc.js';

const publicDir = fileURLToPath(new URL('../public/', import.meta.url));
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript' };

function send(res, status, body, type = 'application/json') {
  res.writeHead(status, { 'Content-Type': type });
  res.end(typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body));
}

export function createApp() {
  return createServer(async (req, res) => {
    const { pathname } = new URL(req.url, 'http://localhost');

    if (req.method === 'POST' && pathname === '/api/calculate') {
      let raw = '';
      for await (const chunk of req) {
        raw += chunk;
        if (raw.length > 1e4) return send(res, 413, { error: 'Payload terlalu besar' });
      }
      try {
        const { op, a, b } = JSON.parse(raw);
        return send(res, 200, { result: calculate(op, a, b) });
      } catch (err) {
        return send(res, 400, { error: err.message });
      }
    }

    if (req.method !== 'GET') return send(res, 405, { error: 'Method tidak diizinkan' });

    const file = normalize(join(publicDir, pathname === '/' ? 'index.html' : pathname));
    if (!file.startsWith(publicDir)) return send(res, 403, { error: 'Dilarang' });
    try {
      send(res, 200, await readFile(file), types[extname(file)] ?? 'application/octet-stream');
    } catch {
      send(res, 404, { error: 'Tidak ditemukan' });
    }
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT) || 3000;
  createApp().listen(port, () => console.log(`Kalkulator berjalan di http://localhost:${port}`));
}
