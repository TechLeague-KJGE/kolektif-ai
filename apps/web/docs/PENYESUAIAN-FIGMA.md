# Penyesuaian terhadap ekspor Figma

Acuan langsung: PDF di `apps/web/umkm/`, terutama frame 01–35. Ekspor dibaca dan dibandingkan secara visual; file sumber tidak diubah. Tata letak memakai komponen React, bukan screenshot sebagai halaman.

| Frame          | Implementasi / keadaan                                                                                                                   |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| 01, 05         | `/welcome`, `/how-it-works`: hero yang tersedia dan tiga kartu cara kerja sejajar.                                                       |
| 02–04, 35      | `/register`, `/login`, `/forgot-password`: panel merek kiri, formulir kanan; kartu cek email setelah validasi.                           |
| 06–10          | `/onboarding`: sidebar lima langkah, pilihan menu, takaran, stok, anggaran. Isian disimpan pada akhir alur.                              |
| 11             | `/dashboard`: banner pendek dengan Taki belanja, tiga metrik, grafik kiri dan stok kanan.                                                |
| 12             | `/prices`: grafik kiri, daftar harga kanan, panel Taki di bawah grafik. Filter simulasi, tabel, dan risiko dapat dibuka sebagai rincian. |
| 13, 22, 29, 32 | `/kitchen`: tabel persediaan; tambah/ubah membuka formulir kiri dan tips Taki kanan. Kembali menampilkan saldo terbaru.                  |
| 14, 24         | `/shopping/:planId`: daftar bahan kiri dan ringkasan biaya kanan; versi, pemasok, jadwal, revisi dan persetujuan tetap tersedia.         |
| 15, 31         | `/history`: tiga metrik dan tabel rencana/penerimaan.                                                                                    |
| 16–19          | `/ai-agent`: maskot di tengah, tiga kartu pertanyaan, kotak pesan ringkas; jawaban dengan kartu stok/harga/anggaran.                     |
| 20             | `/notifications`: daftar pemberitahuan dalam satu panel.                                                                                 |
| 21, 23, 28     | `/settings`: kartu pemilik kiri dan daftar pengaturan kanan; edit profil/anggaran dibuka terpisah.                                       |
| 25–26          | `/receiving`: tabel penerimaan dan ringkasan biaya; setelah simpan tampil kartu keberhasilan dan saldo aktual.                           |
| 27, 34         | `/kitchen/recipes`: pemilihan menu kiri, takaran kanan; ubah membuka formulir resep.                                                     |
| 30, 33         | `/reports`: tiga metrik, distribusi biaya kiri dan saran Taki kanan, rincian penerimaan di bawah.                                        |

Sidebar desktop kembali ke enam menu sumber. Pengaturan berada di bawah. Navigasi bawah ponsel mengikuti aturan responsif `DESIGN.md`: Beranda, Harga, Tanya Taki, Stok, Rencana.

## Data dan fitur yang memengaruhi isi

- Nama, jumlah baris, harga, status, dan tanggal mengikuti data simulasi usaha aktif, bukan angka yang ditempel dari PDF. Fixture harga saat ini mencakup ayam, cabai, dan beras.
- Laporan memakai biaya per bahan karena kategori bahan belum ada dalam model data. Nilainya berasal dari penerimaan aktual. Tidak membuat angka kategori atau penghematan untuk menyamai gambar.
- Detail transaksi memuat versi, ongkir, jadwal dan penerimaan sebagian sesuai kebutuhan produk; tinggi panel dapat bertambah. Persetujuan tetap tidak mengubah stok.
- Onboarding bisa dilewati untuk pengguna yang hanya ingin melihat harga. Pilihan menu/takaran adalah contoh yang dapat diedit, bukan hasil AI. Data usaha lain tidak disalin.
- Frame peta 36–43 tetap di luar cakupan yang disepakati.

## Aset sumber tambahan

`taki-bingung.png` dan ilustrasi mi goreng, ayam geprek, soto ayam, bakso, nasi uduk di `src/assets/takita/` diekstrak dari gambar tertanam PDF **07 · Menu jualan**, beserta transparansinya. Aset lainnya memakai paket lokal yang sudah tersedia.

## Pemeriksaan visual

Screenshot pengembangan berada di `node_modules/.cache/takita-review/full/figma-*.png` (diabaikan Git). Pemeriksaan mencakup layout desktop 1280 px dan ponsel 360 px, alur onboarding, detail rencana, penerimaan sebagian, hasil penerimaan, laporan, dan validasi gagal. Ini penyesuaian struktur/proporsi terhadap ekspor, bukan klaim kesamaan setiap piksel atau integrasi BE selesai.
