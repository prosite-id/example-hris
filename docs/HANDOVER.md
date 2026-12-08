# Serah Terima: Kalkulator Web Sederhana

## Ringkasan
Aplikasi Node.js (>=20, ESM) tanpa dependensi eksternal. Server `node:http` menyajikan `public/` dan API `POST /api/calculate`.

## Struktur
- `src/calc.js`: fungsi `calculate(op, a, b)`; melempar error pada pembagian nol, operator, atau operand tidak valid.
- `src/server.js`: server HTTP dan endpoint API.
- `public/`: HTML, CSS, dan JavaScript frontend.
- `test/calc.test.js`: unit test dan test endpoint.

## Menjalankan
    npm start        # http://localhost:3000
    npm test

Environment: `PORT` (opsional, bawaan 3000). Tidak ada kunci API atau rahasia.

## API
`POST /api/calculate` dengan body `{"op":"+|-|*|/","a":1,"b":2}`.
- 200: `{"result":3}`
- 400: `{"error":"..."}` (mis. pembagian nol)

## Deploy
1. Pastikan Node.js >= 20 terpasang di server.
2. Salin repo ini. Tidak perlu `npm install`.
3. Jalankan `PORT=<port> npm start` di bawah process manager (systemd, pm2, atau container).
4. Letakkan reverse proxy (mis. nginx) dengan HTTPS di depannya.
5. Verifikasi: buka `/` dan kirim satu `POST /api/calculate`.

## Rollback
Deploy ulang commit sebelumnya lalu restart proses. Tidak ada state atau database.

## Batasan yang diketahui
- Tidak ada autentikasi atau rate limiting.
- Belum ada health-check endpoint khusus; gunakan `GET /`.
