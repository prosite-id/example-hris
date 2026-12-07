# Pelatihan Pengguna dan Pendampingan UAT

Cakupan modul: Data Karyawan, Absensi Harian, Pengajuan Cuti.

## 1. Pelatihan Pengguna

| Sesi | Peserta | Materi | Durasi |
|------|---------|--------|--------|
| 1 | Admin HR | Kelola data karyawan (tambah, ubah, nonaktifkan) | 2 jam |
| 2 | Admin HR | Rekap absensi harian, koreksi absensi | 2 jam |
| 3 | Admin HR, atasan | Persetujuan/penolakan pengajuan cuti | 1,5 jam |
| 4 | Karyawan | Absensi harian dan pengajuan cuti | 1 jam |

Setiap sesi: demo singkat, latihan langsung pada lingkungan staging, tanya jawab.
Gunakan data contoh, bukan data karyawan sungguhan.

## 2. Pendampingan UAT

### Persiapan
- Lingkungan staging dan akun uji per peran (admin HR, atasan, karyawan) tersedia.
- Penanggung jawab UAT dari pihak klien sudah ditetapkan.
- Skenario uji disepakati sebelum UAT dimulai.

### Skenario uji
| ID | Skenario | Hasil yang diharapkan |
|----|----------|-----------------------|
| UAT-01 | Admin menambah karyawan baru | Data tersimpan dan tampil di daftar |
| UAT-02 | Admin mengubah dan menonaktifkan karyawan | Perubahan tercermin di daftar |
| UAT-03 | Karyawan melakukan absensi harian | Tercatat pada tanggal berjalan, tidak bisa ganda |
| UAT-04 | Admin melihat rekap absensi | Rekap sesuai data absensi |
| UAT-05 | Karyawan mengajukan cuti | Status "menunggu" dan tampil pada atasan |
| UAT-06 | Atasan menyetujui/menolak cuti | Status berubah, karyawan melihat hasilnya |

### Pelaksanaan
1. Peserta menjalankan skenario; pendamping mencatat hasil (lulus/gagal) dan temuan.
2. Temuan diberi tingkat keparahan (tinggi/sedang/rendah) dan diperbaiki sesuai prioritas.
3. Uji ulang untuk temuan yang diperbaiki.

### Kriteria selesai
- Seluruh skenario lulus atau temuan tersisa disepakati secara tertulis.
- Tidak ada temuan tingkat tinggi yang terbuka.
- Berita acara UAT ditandatangani penanggung jawab klien.
