# Jadwalku 2027

PWA sederhana untuk mengelola jadwal khatib Jumat dan jadwal Ramadhan 2027. Data tersimpan di perangkat dan tetap dapat dibuka secara offline setelah kunjungan pertama.

## Menjalankan

Buka `index.html` melalui server web lokal atau GitHub Pages. Service worker membutuhkan HTTPS (atau localhost) agar fitur offline dapat digunakan.

## Catatan tanggal

Jadwal Jumat diisi otomatis untuk seluruh hari Jumat pada 2027. Jadwal Ramadhan dimulai dari perkiraan 1 Ramadhan 1448 H (8 Februari 2027); tanggal dapat diubah sesuai keputusan rukyat setempat. Kolom pasaran terisi otomatis (Pon, Kliwon, Pahing, Wage, Legi, berulang tiap Jumat mulai Pon pada 1 Januari). Kolom masjid, Subuh, dan Tarawih dapat diisi langsung di tabel. Perubahan disimpan di penyimpanan lokal browser. Tombol Ekspor/Impor memakai format teks dipisah `|`; contoh data ada di folder `data/`.
