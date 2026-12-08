import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { calculate } from './calc.js';

const publicDir = fileURLToPath(new URL('../public/', import.meta.url));
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript' };
const MAX_BODY_BYTES = 10_000;

function send(res, status, body, type = 'application/json', headers = {}) {
  res.writeHead(status, { 'Content-Type': type, ...headers });
  res.end(typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body));
}

// Resolve ke string body, atau null bila melebihi batas byte. Stream tidak dihancurkan
// supaya respons 413 tetap sampai ke klien; sisa body dibuang.
function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    let tooLarge = false;
    req.on('data', (chunk) => {
      if (tooLarge) return;
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        tooLarge = true;
        chunks.length = 0;
        resolve(null);
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
    req.on('close', () => {
      if (!req.complete) reject(new Error('Koneksi terputus'));
    });
  });
}

async function handle(req, res) {
  let pathname;
  try {
    ({ pathname } = new URL(req.url, 'http://localhost'));
  } catch {
    return send(res, 400, { error: 'URL tidak valid' });
  }

  if (req.method === 'POST' && pathname === '/api/calculate') {
    const raw = await readBody(req);
    if (raw === null) {
      return send(res, 413, { error: 'Payload terlalu besar' }, 'application/json', { Connection: 'close' });
    }
    let payload;
    try {
      payload = JSON.parse(raw);
    } catch {
      return send(res, 400, { error: 'Body bukan JSON yang valid' });
    }
    if (payload === null || typeof payload !== 'object' || Array.isArray(payload)) {
      return send(res, 400, { error: 'Body harus berupa objek JSON' });
    }
    try {
      return send(res, 200, { result: calculate(payload.op, payload.a, payload.b) });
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
}

export function createApp() {
  return createServer((req, res) => {
    handle(req, res).catch(() => {
      if (res.headersSent || res.destroyed) res.destroy();
      else send(res, 500, { error: 'Kesalahan server' });
    });
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT) || 3000;
  createApp().listen(port, () => console.log(`Kalkulator berjalan di http://localhost:${port}`));
}
