# Website HRIS Sederhana

## Tech Stack
- Runtime: Node.js (>=20)
- Backend: Express.js (JavaScript/ESM) + penyimpanan JSON/SQLite lokal sederhana di folder data/
- Frontend: HTML, CSS, dan Vanilla JavaScript yang disajikan langsung oleh server Express (folder public/)
- Testing: node --test (built-in Node.js test runner)

## Fitur Wajib
1. Autentikasi sederhana 2 peran: Admin/HR dan Karyawan (seed akun demo di startup)
2. Dashboard ringkas: jumlah karyawan aktif, rekap hadir hari ini, daftar cuti menunggu persetujuan
3. Data Karyawan (CRUD: nama, email, divisi, jabatan, tanggal masuk, status)
4. Absensi Harian: tombol Check-in / Check-out dan riwayat absensi
5. Pengajuan Cuti: karyawan ajukan cuti, Admin/HR setujui atau tolak

## Kriteria Selesai
- package.json lengkap dengan script start dan test
- Semua endpoint API dan UI web berjalan
- Unit/integration test menggunakan node --test lulus semua
