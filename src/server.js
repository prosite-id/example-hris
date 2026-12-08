import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { calculate, CalcError } from './calc.js';

const MAX_BODY = 1024;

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

export const server = http.createServer(async (req, res) => {
  const { pathname } = new URL(req.url, 'http://localhost');

  if (req.method === 'POST' && pathname === '/api/calculate') {
    try {
      let raw = '';
      for await (const chunk of req) {
        raw += chunk;
        if (raw.length > MAX_BODY) return sendJson(res, 413, { error: 'Body terlalu besar' });
      }
      const body = JSON.parse(raw);
      if (body === null || typeof body !== 'object') throw new CalcError('Body tidak valid');
      return sendJson(res, 200, { result: calculate(body.op, body.a, body.b) });
    } catch (err) {
      if (err instanceof CalcError) return sendJson(res, 400, { error: err.message });
      if (err instanceof SyntaxError) return sendJson(res, 400, { error: 'JSON tidak valid' });
      if (!res.headersSent) sendJson(res, 400, { error: 'Request tidak valid' });
      return;
    }
  }

  if (req.method !== 'GET') return sendJson(res, 405, { error: 'Method not allowed' });

  const rel = pathname === '/' ? 'index.html' : pathname.slice(1);
  const file = path.join(publicDir, rel);
  if (!file.startsWith(publicDir + path.sep)) return sendJson(res, 404, { error: 'Not found' });
  try {
    const data = await fs.readFile(file);
    res.writeHead(200, { 'Content-Type': types[path.extname(file)] ?? 'application/octet-stream' });
    res.end(data);
  } catch {
    sendJson(res, 404, { error: 'Not found' });
  }
});

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = process.env.PORT ?? 3000;
  server.listen(port, () => console.log(`Kalkulator berjalan di http://localhost:${port}`));
}
