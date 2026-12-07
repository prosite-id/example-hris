# Panduan Admin

Panduan untuk admin Website HRIS Sederhana.

> Catatan: aplikasi belum ada di repositori ini. Isi di bawah menggambarkan tanggung jawab per modul dan perlu dicocokkan dengan fitur akhir (peran, menu, dan pengaturan).

## Kelola akun
- Buat akun untuk karyawan baru dan nonaktifkan akun karyawan yang keluar.
- Bantu karyawan yang lupa kata sandi.
- Jangan membagikan kredensial admin. Konfigurasi rahasia (kunci API, token) dibaca dari variabel environment; nama variabelnya didokumentasikan di `.env.example`, tanpa nilai.

## Data Karyawan
- Tambah, ubah, dan arsipkan data karyawan.
- Perbaiki data yang dilaporkan salah oleh karyawan.
- Batasi akses data pribadi hanya untuk yang berwenang.

## Absensi Harian
- Pantau rekap absensi harian.
- Tindak lanjuti koreksi absensi yang diajukan karyawan dan catat alasannya.

## Pengajuan Cuti
- Tinjau pengajuan cuti yang masuk, lalu setujui atau tolak.
- Pastikan keputusan tercatat agar status di sisi karyawan ikut berubah.

## Pemeliharaan
- Lakukan pencadangan data secara berkala.
- Laporkan masalah aplikasi ke tim pengembang.
