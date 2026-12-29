# Kolektif AI · Spesifikasi fitur frontend

**Panduan implementasi dan pemeriksaan layar · 23 Desember 2026**
Untuk tim FE, BE, dan OpenCode. Baca [alur pengguna](USER-FLOW.md) jika ingin mengikuti satu contoh dari awal sampai laporan. Baca halaman ini jika ingin tahu apa yang harus tampil dan apa yang terjadi setelah tombol ditekan.

## Cara memakai panduan

- **L00–L28** adalah penanda di dokumen ini. Satu penanda dapat berupa halaman, tab, dialog, atau keadaan pada layar yang sama. Tidak perlu membuat 29 alamat web.
- **A01–A13** membawa pembaca ke langkah pengguna. **K01–K10** dan **U01–U14** mengikuti tab 05 dan 15 Google Docs. **W01–W13** mengacu ke nomor layar Wireframe 1.1.
- **Perlu BE** berarti perilaku layar sudah bisa disiapkan dengan data contoh, sementara rincian cara membaca atau menyimpan datanya perlu dicocokkan dengan tim BE. **Usulan** berarti keputusan yang belum ditetapkan. **Khusus preview** hanya untuk latihan.
- Nama tombol di sini adalah acuan teks FE. Jika preview memakai istilah berbeda, fungsi yang sama cukup memiliki satu tombol. URL di indeks adalah usulan alamat halaman React Router. Alamat API dibahas terpisah. Pertahankan penamaan rute proyek jika sudah ada.
- **Batas produk** — Banyak UMKM dapat mendaftar. Pilot prediksi menargetkan 5–8 bahan di satu wilayah dengan Karawang sebagai pilihan pertama bila datanya layak. Tampilkan cakupan sebenarnya. Bahan di luar cakupan tetap bisa dicatat. Pembayaran, negosiasi atau pemesanan otomatis ke pemasok, kasir, dan pengelolaan jaringan cabang berada di luar versi ini.

## Indeks layar

| Layar atau keadaan | Lokasi yang disarankan | Folder FE |
|---|---|---|
| [L00 · Navigasi bersama](#l00-navigasi-bersama) | Semua halaman pemilik | `layouts` |
| [L01 · Halaman awal](#l01-halaman-awal) | / | `landing` |
| [L02 · Masuk](#l02-masuk) | `/login` | `auth` |
| [L03 · Daftar](#l03-daftar) | `/register` | `auth` |
| [L04 · Lupa kata sandi](#l04-lupa-kata-sandi) | `/forgot-password` | `auth` |
| [L05 · Profil awal dan pilihan usaha](#l05-profil-awal-dan-pilihan-usaha) | `/onboarding` atau dialog pemilih | `businesses` |
| [L06 · Beranda](#l06-beranda) | `/dashboard` | `dashboard` |
| [L07 · Harga dan prediksi tujuh hari](#l07-harga-dan-prediksi-tujuh-hari) | `/prices` | `prices` |
| [L08 · Detail risiko pasar](#l08-detail-risiko-pasar) | Panel di Harga | `prices` |
| [L09 · Dapur dan stok bahan](#l09-dapur-dan-stok-bahan) | `/kitchen` | `kitchen/inventory` |
| [L10 · Resep dan takaran](#l10-resep-dan-takaran) | `/kitchen/recipes` | `kitchen/recipes` |
| [L11 · Pemakaian dan kerusakan](#l11-pemakaian-dan-kerusakan) | `/kitchen/usage` | `kitchen/inventory` |
| [L12 · Riwayat stok](#l12-riwayat-stok) | `/kitchen/history` | `kitchen/inventory` |
| [L13 · Pesanan pelanggan](#l13-pesanan-pelanggan) | `/kitchen/orders` | `kitchen/orders` |
| [L14 · Pemasok dan penawaran](#l14-pemasok-dan-penawaran) | `/kitchen/suppliers` | `kitchen/suppliers` |
| [L15 · Formulir rencana manual](#l15-formulir-rencana-manual) | Mode di Rencana | `shopping` |
| [L16 · AI Agent Center](#l16-ai-agent-center) | `/ai-agent` | `ai-agent` |
| [L17 · Klarifikasi agen](#l17-klarifikasi-agen) | Tahap di AI Agent Center | `ai-agent` |
| [L18 · Progres dan gangguan agen](#l18-progres-dan-gangguan-agen) | Tahap di AI Agent Center | `ai-agent` |
| [L19 · Hasil agen dan tiga pilihan](#l19-hasil-agen-dan-tiga-pilihan) | Hasil di AI Agent Center | `ai-agent` |
| [L20 · Draf dan keputusan pemilik](#l20-draf-dan-keputusan-pemilik) | `/shopping` | `shopping` |
| [L21 · Riwayat agen dan keputusan](#l21-riwayat-agen-dan-keputusan) | `/ai-agent/history` | `ai-agent` |
| [L22 · Penerimaan barang](#l22-penerimaan-barang) | `/receiving` | `receiving` |
| [L23 · Laporan belanja](#l23-laporan-belanja) | `/reports` | `reports` |
| [L24 · Akun dan profil usaha](#l24-akun-dan-profil-usaha) | `/settings` | `settings`, `businesses` |
| [L25 · Notifikasi dan batas minimum](#l25-notifikasi-dan-batas-minimum) | `/notifications` dan panel pengingat | `notifications`, `kitchen/inventory` |
| [L26 · Peninjau informasi pasar](#l26-peninjau-informasi-pasar) | `/market-review` | `market-review` |
| [L27 · Kondisi layar dan penanganan gagal](#l27-kondisi-layar-dan-penanganan-gagal) | Berlaku di semua rute | `components/shared` |
| [L28 · Galeri dan simulasi](#l28-galeri-dan-simulasi) | Khusus preview | `mocks` |

## Aturan bersama

**Satu tujuan utama per tahap.** Dahulukan desktop, lalu periksa di browser lebar 1280 dan 360 piksel. Ikuti panduan visual setelah desain dipilih. Acuan tab 13 menggunakan teks isi 16 piksel, sasaran sentuh minimal 44 × 44 piksel, fokus keyboard terlihat, dan status dengan ikon serta kata. Sediakan ringkasan teks dan tabel untuk grafik. Pastikan nama usaha, versi draf, biaya kirim, dan total tidak terpotong.

**Semua formulir.** Cantumkan satuan dan contoh di samping angka. Terima koma desimal seperti 3,5 kg. Rupiah menggunakan angka bulat. Bedakan nol, belum diisi, dan belum tersedia. Tampilkan kesalahan di dekat kolom dan arahkan fokus ke kesalahan pertama. Saat menyimpan, tunjukkan proses dan cegah klik kedua. Jangan menghapus isian biasa saat jaringan gagal. Jangan menyimpan kata sandi dalam data contoh atau log.

**Kontrol yang berlaku di semua layar.** **Batal**, **Tutup**, ikon ×, dan Escape menutup dialog tanpa menyimpan. Jika ada perubahan yang belum disimpan, minta konfirmasi sebelum membuangnya. Kembalikan fokus ke tombol pembuka. **Kembali** mempertahankan filter yang masih sesuai usaha. Menutup dialog tidak membatalkan permintaan yang sudah diterima server. Untuk kondisi lain, lihat [L27 · Kondisi layar dan penanganan gagal](#l27-kondisi-layar-dan-penanganan-gagal).

**Pembagian kerja.** FE menampilkan data, memeriksa isian awal, dan meminta tindakan. BE memeriksa hak setiap akun, menghitung kebutuhan dan prediksi, serta menyimpan keputusan dan stok. Gunakan data fiktif berlabel **Data contoh** sebelum kontrak siap. Kegagalan API asli tidak boleh digantikan angka simulasi. Daftar hal yang perlu disepakati ada di [catatan integrasi](#catatan-integrasi).

## L00 Navigasi bersama

**Alur** [A12](USER-FLOW.md#a12-mengganti-usaha-dan-keluar-dengan-aman) · [A11](USER-FLOW.md#a11-mengatur-pengingat-dan-menindaklanjuti-perubahan) · **Kebutuhan** K01, K10 · **Wireframe** W01, W02 · [Indeks](#indeks-layar)

**Isi.** Logo Kolektif AI, nama usaha dan wilayah, halaman aktif, tanggal lokal, ikon lonceng dengan jumlah kejadian aktif, serta avatar. Di desktop gunakan sidebar. Di browser kecil gunakan lima menu bawah dengan akses ke fungsi yang sama. Peninjau memakai navigasi terpisah.

| Tombol atau kontrol | Hasil |
|---|---|
| Logo / Beranda | Kembali ke [L06 · Beranda](#l06-beranda) usaha aktif. Logo di halaman publik kembali ke [L01 · Halaman awal](#l01-halaman-awal). |
| Ciutkan / Perluas sidebar | Ubah lebar menu tanpa mereset halaman atau filter. Setiap ikon tetap memiliki nama yang dapat dibaca. |
| Nama usaha / Ganti usaha | Buka pilihan usaha sah melalui [L05 · Profil awal dan pilihan usaha](#l05-profil-awal-dan-pilihan-usaha) jika ada lebih dari satu. Bila hanya satu, tampilkan identitasnya. |
| Harga / Dapur | Buka [L07 · Harga dan prediksi tujuh hari](#l07-harga-dan-prediksi-tujuh-hari) atau [L09 · Dapur dan stok bahan](#l09-dapur-dan-stok-bahan). Tandai menu yang sedang aktif. |
| Rencana | Tampilkan tab AI Agent Center, Draf belanja, Penerimaan, Laporan, dan Riwayat agen. Buka [L16 · AI Agent Center](#l16-ai-agent-center) sebagai titik awal. |
| Draf belanja / angka draf | Buka [L20 · Draf dan keputusan pemilik](#l20-draf-dan-keputusan-pemilik). Angka menunjukkan draf yang perlu keputusan, terpisah dari jumlah notifikasi. |
| Akses cepat AI Agent Center / Penerimaan / Laporan belanja / Riwayat agen | Buka [L16 · AI Agent Center](#l16-ai-agent-center), [L22 · Penerimaan barang](#l22-penerimaan-barang), [L23 · Laporan belanja](#l23-laporan-belanja), atau [L21 · Riwayat agen dan keputusan](#l21-riwayat-agen-dan-keputusan) tanpa membuat data baru. |
| Lonceng / Avatar atau Akun | Lonceng membuka [L25 · Notifikasi dan batas minimum](#l25-notifikasi-dan-batas-minimum). Avatar membuka [L24 · Akun dan profil usaha](#l24-akun-dan-profil-usaha). |

**Cek.** Berpindah tab tidak mengirim formulir. Peralihan usaha tidak menyisakan nama, saldo, atau draf usaha lama. Jika sesi habis, gunakan aturan [L27 · Kondisi layar dan penanganan gagal](#l27-kondisi-layar-dan-penanganan-gagal).

## L01 Halaman awal

**Alur** [A01](USER-FLOW.md#a01-membuka-akun-dan-memilih-usaha) · [A02](USER-FLOW.md#a02-mengecek-harga-tanpa-mengisi-stok) · **Kebutuhan** K01, K02, K03 · **Wireframe** W13 · [Indeks](#indeks-layar)

**Isi.** Pertanyaan “Kapan sebaiknya belanja bahan baku?”, penjelasan prediksi tujuh hari, ilustrasi grafik bertanda **Contoh data**, manfaat, dan tiga langkah dari memilih bahan sampai meninjau saran.

| Tombol | Hasil |
|---|---|
| Fitur | Arahkan ke ringkasan harga, dapur, agen, dan keputusan pemilik. |
| Cara kerja | Buka penjelasan pilih bahan → cek stok → tinjau rencana. |
| Contoh hasil / Lihat contoh hasil | Tampilkan grafik dan contoh rekomendasi fiktif. Menutup contoh mengembalikan pengunjung ke halaman awal. |
| Daftar / Daftar usaha | Buka [L03 · Daftar](#l03-daftar), dilanjutkan profil UMKM. |
| Masuk | Buka [L02 · Masuk](#l02-masuk). Bila ada sesi yang sah, arahkan sesuai aksesnya. |

**Cek.** Pengunjung tidak melihat data usaha sungguhan. Contoh publik tidak menciptakan akun atau stok.

## L02 Masuk

**Alur** [A01](USER-FLOW.md#a01-membuka-akun-dan-memilih-usaha) · [A13](USER-FLOW.md#a13-meninjau-informasi-pasar) · **Kebutuhan** K01 · **Wireframe** W03 · [Indeks](#indeks-layar)

**Isi.** Email, kata sandi, tombol masuk, tautan daftar, dan pemulihan jika aktif. Validasi format email dan isian wajib. Gunakan sesi Supabase Auth.

| Tombol | Hasil |
|---|---|
| Masuk | Periksa sesi dan akses. Pemilik tanpa usaha ke [L05 · Profil awal dan pilihan usaha](#l05-profil-awal-dan-pilihan-usaha), satu usaha ke [L06 · Beranda](#l06-beranda), beberapa usaha ke pemilih [L05 · Profil awal dan pilihan usaha](#l05-profil-awal-dan-pilihan-usaha). Peninjau ke [L26 · Peninjau informasi pasar](#l26-peninjau-informasi-pasar). |
| Belum punya akun? Daftar | Buka [L03 · Daftar](#l03-daftar). |
| Lupa kata sandi? | Buka [L04 · Lupa kata sandi](#l04-lupa-kata-sandi) jika pemulihan sudah diaktifkan. |
| Kembali ke halaman awal | Buka [L01 · Halaman awal](#l01-halaman-awal) tanpa membawa kata sandi. |

**Jika gagal.** Tampilkan “Email atau kata sandi belum sesuai” atau masalah jaringan sesuai respons. Jika sesi valid tetapi daftar usaha gagal dimuat, tampilkan **Coba lagi** untuk memuat daftar. Jangan otomatis membuka profil baru.

## L03 Daftar

**Alur** [A01](USER-FLOW.md#a01-membuka-akun-dan-memilih-usaha) · **Kebutuhan** K01 · **Wireframe** W03 · [Indeks](#indeks-layar)

**Isi.** Nama pemilik, email, kata sandi, ulangi kata sandi. Beri petunjuk syarat sandi yang sesuai konfigurasi autentikasi. Tidak ada pilihan mendaftar sebagai peninjau.

| Tombol | Hasil |
|---|---|
| Buat akun | Periksa nama, email, kekuatan sandi sesuai aturan, dan kecocokan pengulangan. Kirim sekali. Jika sesi aktif lanjut ke [L05 · Profil awal dan pilihan usaha](#l05-profil-awal-dan-pilihan-usaha). Jika verifikasi diperlukan, tampilkan instruksi cek email dan buka [L02 · Masuk](#l02-masuk) setelah verifikasi. |
| Sudah punya akun? Masuk | Kembali ke [L02 · Masuk](#l02-masuk). |

**Jika gagal.** Jelaskan isian yang salah. Bila akun perlu masuk atau dipulihkan, tunjukkan rute yang tersedia. Pembuatan akun dan profil usaha adalah dua tahap. Kegagalan menyimpan profil tidak mengharuskan pendaftaran ulang.

## L04 Lupa kata sandi

**Alur** [A01](USER-FLOW.md#a01-membuka-akun-dan-memilih-usaha) · **Kebutuhan** K01 · **Wireframe** W03 · [Indeks](#indeks-layar)

**Usulan dari wireframe dan preview.** Tampilkan setelah tautan email dan tujuan kembali dari Supabase Auth siap. Jangan menjanjikan pengiriman email dari mode contoh.

| Tahap atau tombol | Hasil |
|---|---|
| Email terdaftar → Kirim tautan pemulihan | Validasi email. Tampilkan “Jika email terdaftar, cek kotak masuk untuk langkah berikutnya.” |
| Tautan valid → Simpan kata sandi baru | Isi kata sandi baru dan ulangannya. Setelah berhasil, arahkan ke [L02 · Masuk](#l02-masuk). |
| Tautan kedaluwarsa → Minta tautan baru | Kembali ke formulir email. Jangan menerima sandi baru dari tautan kedaluwarsa. |
| Kembali ke masuk | Tinggalkan pemulihan tanpa menyimpan sandi. |

## L05 Profil awal dan pilihan usaha

**Alur** [A01](USER-FLOW.md#a01-membuka-akun-dan-memilih-usaha) · [A12](USER-FLOW.md#a12-mengganti-usaha-dan-keluar-dengan-aman) · **Kebutuhan** K01 · **Wireframe** W04, W11 · [Indeks](#indeks-layar)

**Isi profil.** Nama usaha, jenis usaha, kabupaten atau kota, pasar acuan, zona waktu yang bisa dikoreksi, anggaran dalam rupiah yang boleh kosong, serta pilihan bahan yang ingin dipantau jika tersedia. Contoh Karawang memakai Asia/Jakarta. Bahan, resep, dan pemasok bisa dilengkapi kemudian.

| Tombol atau kontrol | Hasil |
|---|---|
| Pilih wilayah / Pasar acuan | Muat pasar yang cocok dan saran zona waktu. Hapus pilihan pasar yang tidak berlaku setelah wilayah berubah. |
| Simpan dan buka beranda | Periksa isian utama, pastikan anggaran tidak negatif jika diisi. Setelah usaha dan akses pemilik berhasil dibuat, buka [L06 · Beranda](#l06-beranda) kosong. Anggaran kosong berarti belum ditetapkan. |
| Pilih nama usaha | Periksa hak, bersihkan data sebelumnya, dan muat [L06 · Beranda](#l06-beranda) tujuan. Pilihan aktif diberi tanda. |
| Batal / Tetap di sini | Pertahankan usaha dan isian sekarang. Pada profil pertama, pengguna boleh keluar dan melanjutkan sesudah masuk lagi. |

**Perlu BE.** Konfirmasi penyimpanan jenis usaha, zona waktu, batas biaya, daftar bahan pantauan, serta daftar akses usaha. Izinkan pemeriksaan harga yang tersedia walaupun lokasi usaha belum masuk pilot. Jangan mengganti wilayah diam-diam.

## L06 Beranda

**Alur** [A01](USER-FLOW.md#a01-membuka-akun-dan-memilih-usaha) · [A02](USER-FLOW.md#a02-mengecek-harga-tanpa-mengisi-stok) · [A06](USER-FLOW.md#a06-meminta-rencana-kepada-agen) · **Kebutuhan** K01, K02, K03, K05, K07, K10 · **Wireframe** W01, W04 · [Indeks](#indeks-layar)

**Beranda baru.** Tampilkan nama usaha dan penjelasan singkat “Belum ada bahan yang dicatat. Kamu tetap bisa melihat harga lokal.” Jangan mengisi akun baru dengan stok atau rencana Warung Melati.

**Beranda aktif.** Tampilkan harga terakhir dan perubahan beserta tanggal, stok layak pakai dan berapa hari cukup untuk pemakaian rutin, anggaran bila ada, jumlah draf menunggu keputusan, grafik ringkas, tabel harga lokal, pesanan tambahan, peringatan, serta saran agen jika sudah ada. Bedakan perkiraan rutin dari risiko setelah pesanan ekstra.

| Tombol atau kontrol | Hasil |
|---|---|
| Lihat harga lokal / Semua harga | Buka [L07 · Harga dan prediksi tujuh hari](#l07-harga-dan-prediksi-tujuh-hari) dengan pasar acuan usaha. Tetap aktif untuk akun baru. |
| Tambah bahan pertama / Cek stok dapur | Buka formulir atau daftar stok di [L09 · Dapur dan stok bahan](#l09-dapur-dan-stok-bahan). |
| Pilih bahan di grafik | Ganti grafik dan ringkasan bahan terkait tanpa mengubah data stok. |
| Detail harga / Nama bahan di tabel | Buka [L07 · Harga dan prediksi tujuh hari](#l07-harga-dan-prediksi-tujuh-hari) dengan bahan, wilayah, dan pasar yang sama. |
| Lihat pesanan | Buka [L13 · Pesanan pelanggan](#l13-pesanan-pelanggan) dengan pesanan aktif terkait. |
| Buat rencana belanja / Buka AI Agent Center | Buka [L16 · AI Agent Center](#l16-ai-agent-center) dengan konteks yang tersedia. Pengguna meninjau sebelum mengirim. |
| Tinjau draf | Buka [L20 · Draf dan keputusan pemilik](#l20-draf-dan-keputusan-pemilik) untuk draf terkait. Bila belum ada draf, tawarkan pembuatan rencana. |

**Jika sebagian layanan gagal.** Pertahankan bagian lain yang berhasil. Stok 0 berarti habis. Stok yang belum ada berarti belum dicatat. Bila rata-rata pemakaian belum diketahui, jangan tampilkan angka hari perkiraan.

## L07 Harga dan prediksi tujuh hari

**Alur** [A02](USER-FLOW.md#a02-mengecek-harga-tanpa-mengisi-stok) · **Kebutuhan** K02, K03, K04 · **Wireframe** W05 · [Indeks](#indeks-layar)

**Isi.** Pilihan bahan, wilayah, tingkat atau jenis pasar, satuan yang didukung, harga terakhir, perbandingan dengan hari sebelumnya bila ada, sumber, tanggal observasi, waktu data diambil, dan label kesegaran. Satu kombinasi yang cocok menunjuk satu rangkaian harga atau *seri*.

| Tombol atau kontrol | Hasil |
|---|---|
| Pilih bahan / Wilayah / Pasar / Satuan | Cocokkan pilihan dengan seri yang tersedia. Perbarui grafik, tabel, sumber, dan risiko bersama. Jangan mencampur unit atau pasar. |
| Arahkan kursor, fokuskan, atau sentuh titik | Tampilkan tanggal, harga per satuan, jenis data aktual atau perkiraan, dan kisaran jika ada. |
| Lihat tabel tujuh hari dan alasan prediksi | Buka tanggal, batas bawah, nilai tengah, batas atas, arah perubahan, label keyakinan, serta alasannya. Sediakan ringkasan teks dan informasi sumber atau versi model bila tersedia. |
| Lihat sumber / Mengapa perlu dipantau? | Buka sumber data harga atau rincian risiko di [L08 · Detail risiko pasar](#l08-detail-risiko-pasar). |
| Cek waktu beli dengan AI | Teruskan pilihan saat ini ke [L16 · AI Agent Center](#l16-ai-agent-center). Jika prediksi tidak layak, beri tahu bahwa perhitungan hanya memakai stok dan penawaran yang sah. |
| Ubah pilihan / Coba lagi | Ganti seri yang tidak tersedia atau muat ulang permintaan baca yang gagal. |

**Aturan grafik.** Garis penuh untuk riwayat, garis putus-putus untuk prediksi, arsiran untuk kisaran. Tujuh tanggal berurutan harus memiliki batas bawah ≤ nilai tengah ≤ batas atas. Bila data kurang, terlambat, tidak sebanding, atau hasil tidak valid, tampilkan riwayat yang sah dan alasannya. Abaikan baris tanpa sumber. Jangan membuat sendiri titik yang hilang. Bila keyakinan belum dinilai, tampilkan “Belum terukur”.

**Contoh cara baca.** Harga terakhir 23 Desember Rp38.500/kg. Perkiraan 30 Desember Rp41.000/kg dengan kisaran Rp39.840–Rp42.160/kg. Label “Sedang” harus disertai alasan bila dikirim BE. Harga pemasok dapat berbeda.

## L08 Detail risiko pasar

**Alur** [A02](USER-FLOW.md#a02-mengecek-harga-tanpa-mengisi-stok) · [A11](USER-FLOW.md#a11-mengatur-pengingat-dan-menindaklanjuti-perubahan) · [A13](USER-FLOW.md#a13-meninjau-informasi-pasar) · **Kebutuhan** K04 · **Wireframe** W05 · [Indeks](#indeks-layar)

**Isi.** Kartu kalender atau musim, cuaca, pasokan atau distribusi, dan kebijakan atau berita terverifikasi. Cantumkan bahan, wilayah terdampak, sumber, tanggal kejadian dan publikasi, terakhir diperbarui, masa berlaku, status verifikasi, dan saran praktis.

| Tombol | Hasil |
|---|---|
| Buka kartu risiko | Tampilkan fakta, kaitannya dengan bahan atau jalur pasokan, dan hal yang masih berupa kemungkinan. |
| Buka sumber | Buka rujukan asli yang sah. Jika tautan tidak tersedia, tampilkan nama sumber dan keterangan. |
| Kembali ke harga | Tutup panel tanpa mengubah pilihan pasar dan bahan. |

**Cek.** Risiko kedaluwarsa, ditolak, belum diverifikasi, atau dari wilayah yang tidak relevan tidak muncul sebagai peringatan aktif. Bedakan “Belum ada risiko aktif” dari “Data risiko belum tersedia”. Peringatan tidak otomatis mengubah prediksi atau jadwal pemasok.

## L09 Dapur dan stok bahan

**Alur** [A03](USER-FLOW.md#a03-menyiapkan-dapur-dan-mencatat-stok-keluar) · [A04](USER-FLOW.md#a04-menyiapkan-resep-dan-pesanan-pelanggan) · **Kebutuhan** K05 · **Wireframe** W06 · [Indeks](#indeks-layar)

**Isi.** Tab Stok, Resep, Pemakaian, Pesanan, Pemasok, dan Riwayat stok. Daftar bahan berisi nama, stok layak pakai, satuan, dan status. Detail memuat pemakaian harian, perkiraan lama stok, cadangan, kapasitas, daya simpan, tambahan pesanan, dan waktu kiriman berikutnya bila sudah pasti.

| Tombol atau kontrol | Hasil |
|---|---|
| Pilih nama bahan | Buka detail bahan itu. Tunjukkan bila belum ada harga lokal atau penawaran pemasok. |
| Tambah bahan | Isi nama, satuan, stok awal, pemakaian harian, cadangan, kapasitas, dan daya simpan. Hubungkan ke komoditas pasar bila tersedia. |
| Simpan bahan | Periksa nama, satuan, angka tidak negatif, dan kapasitas. Setelah berhasil, tampilkan saldo awal satu kali. Hindari menyimpan bahan dan mengirim lagi pergerakan awal yang sama. |
| Ubah / Simpan perubahan | Koreksi data bahan. Jika saldo salah, catat selisih dan alasan melalui pergerakan stok. Pertahankan riwayat. |
| Atur batas stok | Buka [L25 · Notifikasi dan batas minimum](#l25-notifikasi-dan-batas-minimum) dengan bahan terpilih. |
| Catat pemakaian atau kerusakan | Buka [L11 · Pemakaian dan kerusakan](#l11-pemakaian-dan-kerusakan) untuk bahan yang dipilih. |
| Riwayat stok | Buka [L12 · Riwayat stok](#l12-riwayat-stok) dengan penyaring bahan saat ini. |
| Hitung kebutuhan | Teruskan bahan ke [L16 · AI Agent Center](#l16-ai-agent-center) atau gunakan [L15 · Formulir rencana manual](#l15-formulir-rencana-manual) saat perlu mengisi secara manual. |
| Resep / Pesanan / Pemasok | Buka [L10 · Resep dan takaran](#l10-resep-dan-takaran), [L13 · Pesanan pelanggan](#l13-pesanan-pelanggan), atau [L14 · Pemasok dan penawaran](#l14-pemasok-dan-penawaran) di usaha yang sama. |

**Cek.** Peringatkan jika nama dan satuan mengarah ke bahan yang sudah ada. Jelaskan jika stok melebihi kapasitas atau satuan tidak cocok. Jangan mengubah kg menjadi liter tanpa aturan yang sah. Jika belum ada data pemakaian, tawarkan melengkapi data dan jangan membagi dengan nol.

## L10 Resep dan takaran

**Alur** [A04](USER-FLOW.md#a04-menyiapkan-resep-dan-pesanan-pelanggan) · **Kebutuhan** K05, K06 · **Wireframe** W06 · [Indeks](#indeks-layar)

**Isi.** Daftar menu dan takaran beberapa bahan per porsi. Formulir menampilkan nama menu dan baris bahan, takaran, serta satuan. Contoh Nasi ayam menggunakan ayam 70 g, beras 100 g, dan minyak 10 ml per porsi.

| Tombol atau kontrol | Hasil |
|---|---|
| Tambah resep / Ubah | Buka formulir kosong atau data resep terpilih. |
| Tambah bahan ke resep | Tambah satu baris untuk memilih bahan yang sudah dicatat dan memasukkan takaran. Bila belum tersedia, arahkan ke [L09 · Dapur dan stok bahan](#l09-dapur-dan-stok-bahan). |
| Lepas baris | Hilangkan baris dari formulir resep saja. Bahan tetap tersedia di Dapur. |
| Simpan resep | Periksa nama dan minimal satu bahan dengan takaran positif. Cegah baris ganda yang menghitung bahan yang sama dua kali. Gunakan satuan yang dapat disamakan. |
| Buka pesanan | Buka [L13 · Pesanan pelanggan](#l13-pesanan-pelanggan) dengan resep terkait agar pengguna dapat membuat pesanan. |

**Cek.** Menyimpan resep tidak memotong stok. Jika resep terkait pesanan aktif diubah, beri tahu bahwa kebutuhan perlu diperiksa lagi. Bagaimana versi resep terhubung ke pesanan perlu dikonfirmasi dengan BE.

## L11 Pemakaian dan kerusakan

**Alur** [A03](USER-FLOW.md#a03-menyiapkan-dapur-dan-mencatat-stok-keluar) · **Kebutuhan** K05 · **Wireframe** W06 · [Indeks](#indeks-layar)

**Isi.** Bahan, saldo saat ini, jumlah dan satuan, alasan **Dipakai memasak** atau **Rusak atau terbuang**, serta perkiraan sisa. Gunakan tanggal pencatatan dari server. Jangan memasukkan kerusakan sebagai pesanan pelanggan.

| Tombol atau kontrol | Hasil |
|---|---|
| Pilih bahan / alasan | Perbarui saldo dan satuan. Jelaskan dampak pada stok. |
| Simpan pemakaian | Minta jumlah positif, samakan satuan dan kirim pengurangan satu kali. Setelah sukses, tampilkan saldo yang dikembalikan server dan perbarui Beranda, detail, serta riwayat. |
| Lihat riwayat | Buka [L12 · Riwayat stok](#l12-riwayat-stok) untuk memeriksa catatan terbaru. |

**Cek.** Dari 7 kg, pemakaian 500 g menghasilkan 6,5 kg. Jika stok sekarang kurang dari yang diminta, tampilkan saldo aktual, pertahankan isian, dan jangan mencatat pengurangan. Hitung ulang kelayakan draf terkait bila stok berubah.

## L12 Riwayat stok

**Alur** [A03](USER-FLOW.md#a03-menyiapkan-dapur-dan-mencatat-stok-keluar) · [A09](USER-FLOW.md#a09-mencatat-kiriman-sebagian-sampai-selesai) · **Kebutuhan** K05, K09 · **Wireframe** W06 · [Indeks](#indeks-layar)

**Isi.** Waktu lokal, nama bahan, alasan, jumlah masuk atau keluar, satuan, saldo sesudahnya, dan referensi penerimaan jika ada. Bedakan stok awal, koreksi, pemakaian, kerusakan, dan penerimaan.

| Tombol atau kontrol | Hasil |
|---|---|
| Bahan / Jenis / Semua | Saring daftar untuk usaha aktif. **Semua** mengembalikan pilihan penyaring yang bersangkutan. |
| Buka referensi kiriman | Buka rincian penerimaan terkait bila pengenal tersedia dan akun berhak. |
| Catat pemakaian | Buka [L11 · Pemakaian dan kerusakan](#l11-pemakaian-dan-kerusakan). |

**Perlu BE.** Daftar riwayat membutuhkan operasi baca. Jika belum tersedia, siapkan data contoh. Saat belum ada catatan, jelaskan cara membuat catatan pertama. Jangan menyimpulkan riwayat dari saldo akhir.

## L13 Pesanan pelanggan

**Alur** [A04](USER-FLOW.md#a04-menyiapkan-resep-dan-pesanan-pelanggan) · [A06](USER-FLOW.md#a06-meminta-rencana-kepada-agen) · **Kebutuhan** K05, K06 · **Wireframe** W06 · [Indeks](#indeks-layar)

**Isi.** Daftar nomor pesanan, nama atau penanda pelanggan bila diperlukan, menu, porsi, waktu harus siap, dan status. Detail memuat takaran tersimpan serta tambahan tiap bahan di luar rutinitas.

| Tombol atau kontrol | Hasil |
|---|---|
| Semua status / Aktif / Selesai / Dibatalkan | Saring daftar. Hanya tambahan aktif pada periode yang relevan ikut dihitung. |
| Tambah pesanan | Isi menu, porsi bulat positif, tanggal dan jam siap, serta penanda pelanggan bila perlu. Jika resep belum ada, **Buat resep dahulu** membuka [L10 · Resep dan takaran](#l10-resep-dan-takaran). |
| Lihat detail / Ubah | Buka catatan yang sama. Lihat jumlah per bahan dan ubah porsi, waktu, atau status yang diizinkan. |
| Simpan pesanan | Simpan sekali, perbarui daftar aktif, kebutuhan, dan ringkasan Beranda. Perubahan status selesai atau batal perlu tercermin pada hitungan berikutnya. |
| Hitung rencana | Teruskan pesanan dengan ID yang sama ke [L16 · AI Agent Center](#l16-ai-agent-center). |

**Cek.** Dua pesanan berbeda masing-masing 30 dan 20 porsi bisa berjumlah 50. Mengirim ulang satu ID tidak menambah 50 lagi. Mengubah pesanan tidak otomatis mencatat stok keluar. Cocokkan nama status dengan kesepakatan data BE.

## L14 Pemasok dan penawaran

**Alur** [A05](USER-FLOW.md#a05-membandingkan-tawaran-pemasok) · **Kebutuhan** K05, K07 · **Wireframe** W06 · [Indeks](#indeks-layar)

**Isi.** Pilih bahan dan jumlah yang dibandingkan. Tabel menampilkan nama pemasok, harga per satuan, ongkir, perkiraan jumlah biaya, batas pemesanan bila tersedia, lama kirim, waktu tiba, masa berlaku penawaran, dan tanda terlambat. Bedakan harga pemasok dari grafik pasar.

| Tombol atau kontrol | Hasil |
|---|---|
| Tambah pemasok | Masukkan nama pemasok, lalu hubungkan dengan penawaran bahan terkait. |
| Tambah penawaran / Ubah | Pilih pemasok dan bahan. Isi harga, satuan, ongkir, masa berlaku, tanggal dan jam tiba atau lama kirim. |
| Simpan penawaran | Periksa harga, biaya kirim, dan jadwal. Ongkir nol berarti gratis bila dikonfirmasi. Ongkir kosong berarti belum diketahui. |
| Pilih | Gunakan penawaran untuk perhitungan berikutnya. Tunjukkan bila perlu konfirmasi, telah kedaluwarsa, atau tiba terlambat. |
| Lihat perbandingan strategi | Kembali ke [L19 · Hasil agen dan tiga pilihan](#l19-hasil-agen-dan-tiga-pilihan) bila hasil masih sesuai. Jika input berubah, arahkan ke hitung ulang di [L16 · AI Agent Center](#l16-ai-agent-center). |

**Cek.** Total satu bahan membantu membandingkan pemasok. Pada draf banyak bahan, hitung ongkir tiap kiriman sekali. Pilihan pemasok tidak menghubungi pihak luar. Perubahan tidak mengganti isi rencana yang sudah disetujui secara diam-diam.

## L15 Formulir rencana manual

**Alur** [A05](USER-FLOW.md#a05-membandingkan-tawaran-pemasok) · [A06](USER-FLOW.md#a06-meminta-rencana-kepada-agen) · [A08](USER-FLOW.md#a08-merevisi-menolak-atau-menyetujui-draf) · **Kebutuhan** K06, K07, K08 · **Wireframe** W07, W08 · [Indeks](#indeks-layar)

**Kapan dibuka.** Pemilik memilih pengisian manual atau layanan AI tidak tersedia. Google Docs meminta formulir manual tetap dapat dibuka. **Perlu BE** untuk jalur hitung dan simpan tanpa agen. Penempatan sebagai mode di Rencana adalah usulan FE.

**Isi.** Periode belanja, pilihan bahan, pesanan terkait, jumlah, stok dan cadangan, pemasok, harga, jadwal, ongkir per kiriman, dan anggaran. Tampilkan data yang diketahui beserta waktunya. Bedakan isian sementara dari draf tersimpan.

| Tombol | Hasil |
|---|---|
| Isi manual | Buka isian dengan konteks usaha dan bahan. Jangan menyalin permintaan agen yang masih diproses menjadi transaksi baru. |
| Pilih pemasok / Lengkapi data | Buka [L14 · Pemasok dan penawaran](#l14-pemasok-dan-penawaran) atau [L09 · Dapur dan stok bahan](#l09-dapur-dan-stok-bahan) dan kembali dengan isian yang masih relevan. |
| Periksa rencana | Bila BE mendukung, periksa aturan yang sama dengan agen. Jika layanan hitung belum tersedia, pertahankan formulir dan jelaskan bahwa hasil belum diverifikasi. |
| Tinjau draf | Hanya bila server sudah menyimpan rencana bernomor dan berversi, buka [L20 · Draf dan keputusan pemilik](#l20-draf-dan-keputusan-pemilik). Jangan mengaktifkan persetujuan atas hitungan lokal. |
| Kembali ke agen | Buka [L16 · AI Agent Center](#l16-ai-agent-center) atau [L18 · Progres dan gangguan agen](#l18-progres-dan-gangguan-agen) untuk melihat status sebelumnya tanpa mengirim ulang. |

## L16 AI Agent Center

**Alur** [A06](USER-FLOW.md#a06-meminta-rencana-kepada-agen) · **Kebutuhan** K06, K07 · **Wireframe** W07 · [Indeks](#indeks-layar)

**Isi.** Nama usaha, bahan dan pasar yang dibawa dari layar sebelumnya, kolom tujuan dengan bahasa sehari-hari, periode kebutuhan, batas anggaran bila ada, pesanan aktif dan ringkasan data yang dipakai. Tampilkan daya simpan, stok, waktu butuh, dan penawaran jika tersedia. Contoh permintaan cukup sebagai petunjuk di kolom.

| Tombol atau kontrol | Hasil |
|---|---|
| Pilih pesanan aktif | Tampilkan nomor, menu, jumlah dan waktu. Tandai yang sudah diperhitungkan. |
| Tambah 20 porsi / Untuk 2 hari | Jika pintasan contoh dipakai, hanya isi teks yang bisa diubah. Tidak langsung membuat pesanan atau memanggil server. |
| Jalankan agen | Periksa tujuan dan batasan. Kirim sekali. Simpan nomor proses lalu buka [L18 · Progres dan gangguan agen](#l18-progres-dan-gangguan-agen). Jika ada pertanyaan, buka [L17 · Klarifikasi agen](#l17-klarifikasi-agen). |
| Buka Dapur / Lengkapi data | Arahkan ke bahan, resep, pesanan, atau pemasok yang belum lengkap. Pengguna dapat kembali tanpa mengulang tujuan. |
| Isi manual / Riwayat tugas | Buka [L15 · Formulir rencana manual](#l15-formulir-rencana-manual) atau [L21 · Riwayat agen dan keputusan](#l21-riwayat-agen-dan-keputusan) tanpa menjalankan ulang permintaan. |

**Cek.** Bila hanya ingin membaca harga, pengguna tetap bisa membuka [L07 · Harga dan prediksi tujuh hari](#l07-harga-dan-prediksi-tujuh-hari). Jangan mengharuskan pengguna mengetik ulang stok dan pesanan yang sudah ada. Jika anggaran belum diisi, jelaskan bahwa batas belum ditetapkan. Jangan menganggapnya nol atau menyatakan anggaran aman tanpa pemeriksaan.

## L17 Klarifikasi agen

**Alur** [A06](USER-FLOW.md#a06-meminta-rencana-kepada-agen) · **Kebutuhan** K06 · **Wireframe** W07 · [Indeks](#indeks-layar)

**Isi.** Pertanyaan dari server, alasan informasi dibutuhkan, dan hanya kolom yang relevan. Contoh “Menu ayam yang mana?” bila Nasi ayam dan Ayam bakar memiliki takaran berbeda.

| Tombol atau kontrol | Hasil |
|---|---|
| Pilih menu / Porsi tambahan | Tampilkan resep yang sesuai dan jumlah porsi. Jika resep tidak ada, buka [L10 · Resep dan takaran](#l10-resep-dan-takaran). |
| Gunakan pesanan tercatat / Tambahan baru | Hubungkan dengan ID lama atau tandai permintaan tambahan. Tampilkan ringkasan sebelum melanjutkan. |
| Tambahkan ke jumlah aktif / Gunakan sebagai total | Jelaskan bahwa 50 + 20 menjadi 70, sedangkan total 20 berarti 20 untuk skenario yang dihitung. Jangan mengubah catatan pelanggan tanpa tindakan tersendiri. |
| Lanjutkan perhitungan | Validasi jawaban lalu teruskan ke proses yang sama sesuai kontrak. Buka [L18 · Progres dan gangguan agen](#l18-progres-dan-gangguan-agen). |
| Batalkan / Kembali | Tinggalkan pertanyaan tanpa membuat keputusan. Tidak mengklaim proses server dibatalkan bila layanan pembatalan tidak ada. |

**Perlu BE.** Pastikan bentuk jawaban, cara menghubungkannya ke nomor proses, dan pembedaan skenario dengan perubahan pesanan tersimpan. Jika jawaban gagal terkirim, pertahankan pilihan dan periksa status sebelum mengulang.

## L18 Progres dan gangguan agen

**Alur** [A06](USER-FLOW.md#a06-meminta-rencana-kepada-agen) · **Kebutuhan** K06, K07 · **Wireframe** W07 · [Indeks](#indeks-layar)

**Isi.** Nomor proses, tujuan, waktu mulai, status, langkah aktif, dan ringkasan hasil. Gunakan bahasa pemilik, misalnya “Memeriksa persediaan”. Pada rincian teknis, tampilkan nama fungsi yang benar-benar dipanggil.

| Langkah server | Bukti yang terlihat |
|---|---|
| Memahami tujuan | Menu, jumlah, waktu, dan batasan atau pertanyaan yang masih terbuka. |
| `get_kitchen` | Stok, resep, pemakaian, kapasitas, sisa kiriman dan pesanan yang dipakai. |
| `get_forecast` | Bahan, wilayah, hari acuan, kisaran, risiko, atau alasan prediksi tidak layak. |
| `compare_options` | Perbandingan jadwal, jumlah, biaya, dan kendala setiap cara belanja. |
| `save_draft` | Nomor dan versi draf yang benar-benar disimpan. Jika tak ada opsi aman, jelaskan mengapa draf tidak dibuat. |

| Tombol atau kejadian | Hasil |
|---|---|
| Perlu jawaban | Arahkan ke [L17 · Klarifikasi agen](#l17-klarifikasi-agen) sambil mempertahankan nomor proses. |
| Cek status | Setelah 30 detik tanpa hasil, tampilkan penjelasan dan tombol ini. Baca proses lama. Jangan membuat permintaan belanja baru. |
| Selesai / Lihat hasil | Buka [L19 · Hasil agen dan tiga pilihan](#l19-hasil-agen-dan-tiga-pilihan). Gunakan rujukan draf yang dikirim server bila ada. |
| Coba lagi | Periksa dahulu apakah proses lama sudah selesai atau masih berjalan. Ulangi tindakan yang sama secara aman bila memang gagal. |
| Isi manual / Kembali ke agen | Buka [L15 · Formulir rencana manual](#l15-formulir-rencana-manual) atau [L16 · AI Agent Center](#l16-ai-agent-center). Biarkan grafik dan draf lama yang sah tetap bisa dibuka. |

**Cek.** Jangan mengisi persentase, waktu selesai, atau keberhasilan palsu. Bedakan agen gagal total dengan prediksi yang kurang datanya. Kondisi kedua masih memungkinkan hitungan kebutuhan stok.

## L19 Hasil agen dan tiga pilihan

**Alur** [A06](USER-FLOW.md#a06-meminta-rencana-kepada-agen) · [A07](USER-FLOW.md#a07-membandingkan-pilihan-dan-membaca-hitungan) · **Kebutuhan** K07 · **Wireframe** W07 · [Indeks](#indeks-layar)

**Isi.** Ringkasan tindakan, jumlah per bahan, kapan pesan dan tiba, alasan, sumber harga, stok saat dihitung, kebutuhan rutin, pesanan tambahan, cadangan, dan kiriman pasti. Tampilkan subtotal, ongkir, total, sisa atau kekurangan anggaran, kapasitas, dan risiko. Nyatakan bila saran hanya berdasarkan stok.

| Tombol atau kontrol | Hasil |
|---|---|
| Beli sekarang / Bertahap / Tunggu | Buka detail masing-masing. Tampilkan biaya dan jadwal setiap kiriman, kapan cek ulang, batas waktu pesan, serta alasan layak atau ditolak. Tandai biaya belum diketahui jika belum pasti. |
| Lihat rincian | Buka perhitungan tiap bahan dan asal angka. Jumlah beli paling rendah nol. Kebutuhan yang belum ditutup stok atau kiriman tepat waktu perlu dijelaskan. |
| Bandingkan pemasok / Lihat harga | Buka [L14 · Pemasok dan penawaran](#l14-pemasok-dan-penawaran) atau [L07 · Harga dan prediksi tujuh hari](#l07-harga-dan-prediksi-tujuh-hari) sambil membawa bahan yang sama. |
| Ubah batasan / Hitung ulang pilihan | Kembali ke [L16 · AI Agent Center](#l16-ai-agent-center) dengan masukan sebelumnya. Kirim untuk dihitung ulang setelah pemilik selesai mengubah. Tunjukkan perbedaan hasil lama dan baru. |
| Periksa draf belanja | Buka [L20 · Draf dan keputusan pemilik](#l20-draf-dan-keputusan-pemilik) dengan nomor dan versi yang sesuai. Tidak menyetujui otomatis. |

**Kondisi khusus.** Jika tidak ada yang layak, tunjukkan penyebab dan **Ubah batasan**, tanpa tombol persetujuan. Jika pembelian tidak diperlukan, tampilkan waktu pemeriksaan berikutnya. Prediksi turun tidak membenarkan kiriman yang membuat stok habis sebelum produksi.

## L20 Draf dan keputusan pemilik

**Alur** [A07](USER-FLOW.md#a07-membandingkan-pilihan-dan-membaca-hitungan) · [A08](USER-FLOW.md#a08-merevisi-menolak-atau-menyetujui-draf) · **Kebutuhan** K07, K08 · **Wireframe** W08 · [Indeks](#indeks-layar)

**Daftar.** Tampilkan rencana usaha aktif dengan nomor, versi, waktu, ringkasan bahan, total, dan status. Jika belum ada, tampilkan **Buat rencana belanja** ke [L16 · AI Agent Center](#l16-ai-agent-center). Daftar dan pemilihan beberapa draf memerlukan kesepakatan operasi baca dengan BE.

**Detail.** Sebelum mengambil keputusan, pemilik harus melihat nama usaha, versi, jadwal pesan dan tiba, pemasok, harga dan masa berlaku, kapasitas, daya simpan, jumlah × harga tiap bahan, subtotal, ongkir tiap kiriman, total, anggaran dan sisa atau kekurangan. Tunjukkan sumber harga dan alasan bila persetujuan ditahan.

| Tombol | Hasil |
|---|---|
| Tinjau draf / Buka versi terbaru | Ambil detail terkini, cek ulang kelayakan, dan perlihatkan perubahan jumlah, biaya, jadwal, atau stok. Jangan menerapkan keputusan dari versi lama. |
| Bahan lain / Lihat rincian | Uraikan seluruh baris dan ongkir per pengiriman agar subtotal bisa diperiksa. |
| Revisi / Ubah | Buka isian yang boleh diubah seperti jumlah, harga, ongkir, dan jadwal. Jika perlu, kembali ke [L14 · Pemasok dan penawaran](#l14-pemasok-dan-penawaran) untuk mengoreksi penawaran. |
| Simpan revisi / Hitung ulang | Kirim perubahan bersama versi awal. Server memeriksa ulang semua opsi. Tampilkan perbedaan sebelum dan sesudah. Revisi menunggu keputusan baru. |
| Tolak → Ya, tolak | Konfirmasi draf yang dimaksud. Setelah berhasil, tandai ditolak dan pertahankan riwayat. Tidak ada penerimaan atau perubahan stok. |
| Setujui rencana → Ya, setujui | Konfirmasi usaha, versi, total termasuk ongkir, dan jadwal. Kirim versi dan keputusan pemilik sekali. Setelah sukses tampilkan “Rencana disetujui. Hubungi pemasok untuk memesan.” |
| Batal | Tutup konfirmasi tanpa mengirim keputusan. |
| Catat barang datang / Lihat penerimaan | Buka [L22 · Penerimaan barang](#l22-penerimaan-barang) untuk rencana disetujui. Jika masih menunggu, menutup formulir tidak mengubah stok. |

**Kapan persetujuan ditahan.** Pengguna tanpa hak tidak melihat tombol. Jika tidak ada opsi aman, sembunyikan persetujuan. Untuk versi lama, ditolak, sudah diputuskan, stok berubah, jam tiba tidak pasti, biaya belum lengkap, kapasitas tidak cukup, bahan akan rusak, atau anggaran terlampaui, jangan izinkan persetujuan. Tampilkan alasan dan jalan keluarnya. Total sama dengan batas masih layak bila semua syarat lain terpenuhi.

## L21 Riwayat agen dan keputusan

**Alur** [A06](USER-FLOW.md#a06-meminta-rencana-kepada-agen) · [A08](USER-FLOW.md#a08-merevisi-menolak-atau-menyetujui-draf) · **Kebutuhan** K06, K07, K08 · **Wireframe** W07, W08 · [Indeks](#indeks-layar)

**Isi.** Daftar tugas usaha aktif, tujuan singkat, tanggal, nomor proses, status, draf terkait, versi dan ringkasan keputusan. Pisahkan riwayat fungsi agen dari keputusan pemilik. Tampilkan waktu, pelaku yang berhak, serta versi keputusan jika tersedia.

| Tombol | Hasil |
|---|---|
| Pilih tugas / Lihat detail | Buka langkah, sumber, waktu, status, dan ringkasan keluaran server. Jangan menampilkan token atau data privat yang tidak diperlukan. |
| Lanjutkan / Cek status | Kembali ke pertanyaan [L17 · Klarifikasi agen](#l17-klarifikasi-agen) atau pemantauan [L18 · Progres dan gangguan agen](#l18-progres-dan-gangguan-agen) dengan proses asli. |
| Buka draf | Buka [L20 · Draf dan keputusan pemilik](#l20-draf-dan-keputusan-pemilik). Versi lama bisa dibaca sebagai pembanding, tetapi tidak bisa disetujui. |
| Buka agen | Buka [L16 · AI Agent Center](#l16-ai-agent-center) untuk tujuan baru. Jangan menjalankan ulang saat sekadar membuka halaman. |

**Perlu BE.** Membaca satu proses belum cukup untuk daftar riwayat. Sepakati data ringkasan, hubungan antarversi, dan cara membuka ulang draf setelah masuk kembali.

## L22 Penerimaan barang

**Alur** [A09](USER-FLOW.md#a09-mencatat-kiriman-sebagian-sampai-selesai) · **Kebutuhan** K09 · **Wireframe** W09 · [Indeks](#indeks-layar)

**Isi.** Rencana disetujui, nomor kiriman, pemasok, tanggal dan jam aktual beserta zona waktu, ongkir aktual, serta setiap baris bahan. Per baris tampilkan unit, jumlah direncanakan, sudah diterima, yang masih ditunggu, jumlah kali ini, harga beli aktual per satuan, dan mutu jika dicatat. Tampilkan pratinjau perubahan stok.

| Tombol atau kontrol | Hasil |
|---|---|
| Pilih rencana / Pilih kiriman | Muat sisa per bahan. Jika belum ada rencana yang disetujui, jelaskan alasannya dan arahkan ke [L20 · Draf dan keputusan pemilik](#l20-draf-dan-keputusan-pemilik). |
| Catat barang datang | Buka formulir untuk satu kiriman. Pemilik memilih hanya bahan yang benar-benar diterima. |
| Ubah jumlah / harga / ongkir | Perbarui pratinjau jumlah dan biaya. Tampilkan biaya kirim sekali untuk seluruh kiriman. Pratinjau tidak mengubah saldo. |
| Simpan penerimaan | Periksa waktu, minimal satu jumlah positif, satuan, harga dan ongkir aktual. Cegah pencatatan melebihi sisa tanpa penyelesaian yang sah. Kirim dengan identitas transaksi unik. |
| Catat sisa kiriman | Buka formulir baru saat kiriman fisik berikutnya tiba. Gunakan nomor transaksi baru dan hanya jumlah yang belum diterima. |
| Lihat laporan / Riwayat stok | Buka [L23 · Laporan belanja](#l23-laporan-belanja) atau [L12 · Riwayat stok](#l12-riwayat-stok) dengan referensi yang sama. |

**Saat berhasil.** Gunakan saldo dari server, perbarui Beranda dan Dapur, dan tampilkan jumlah yang masih ditunggu. Kiriman sebagian tetap terbuka. Jika ada kendala kapasitas atau jumlah tidak cocok, minta pemeriksaan dan jangan mengubah jumlah otomatis.

**Saat jawaban terputus.** Pastikan apakah transaksi lama sudah tercatat. Untuk isi yang sama, gunakan kunci yang sama jika perlu mengirim ulang. Jangan membuat kunci baru hanya karena tombol ditekan dua kali. Stok dan catatan harus sama-sama tersimpan atau sama-sama tidak berubah.

## L23 Laporan belanja

**Alur** [A10](USER-FLOW.md#a10-memeriksa-hasil-belanja) · **Kebutuhan** K09 · **Wireframe** W10 · [Indeks](#indeks-layar)

**Isi.** Rentang tanggal, total biaya bahan yang benar-benar diterima, ongkir, total dibayar, daftar kiriman, dan sisa pesanan yang belum tiba. Detail tiap baris memuat bahan, mutu bila tersedia, jumlah, satuan, pemasok, harga beli, harga pasar setempat pada tanggal penerimaan, sumber, serta selisih.

| Tombol atau kontrol | Hasil |
|---|---|
| Dari tanggal / Sampai tanggal → Terapkan | Saring menurut waktu penerimaan lokal. Jika tanggal akhir lebih awal, tandai kolomnya. Jangan mengubah hasil sebelumnya sampai rentang valid. |
| Semua tanggal / Tampilkan seluruh periode | Hapus penyaring dan tampilkan seluruh periode yang tersedia. |
| Pilih kiriman / Lihat rincian biaya | Uraikan harga beli × jumlah aktual tiap bahan, nilai pembanding, selisih sebelum ongkir, ongkir kiriman sekali, dan total dibayar. |
| Catat barang datang | Bila masih ada kiriman, buka [L22 · Penerimaan barang](#l22-penerimaan-barang). |

**Cara membaca angka.** Selisih = (harga beli − harga pasar sejenis pada tanggal penerimaan) × jumlah aktual. Nilai positif berarti lebih mahal, negatif berarti lebih murah. Harga pasar tanpa sumber atau tidak sebanding tidak dipakai. Jika acuan hilang, tampilkan biaya aktual tanpa persentase atau klaim penghematan. Jika tidak ada kiriman pada periode itu, tawarkan **Semua tanggal**.

## L24 Akun dan profil usaha

**Alur** [A11](USER-FLOW.md#a11-mengatur-pengingat-dan-menindaklanjuti-perubahan) · [A12](USER-FLOW.md#a12-mengganti-usaha-dan-keluar-dengan-aman) · **Kebutuhan** K01, K10 · **Wireframe** W11 · [Indeks](#indeks-layar)

**Isi.** Nama pemilik, email, usaha aktif, jenis, wilayah, pasar, zona waktu, anggaran opsional, serta ringkasan pengingat. Bedakan identitas akun dari data usaha.

| Tombol | Hasil |
|---|---|
| Ubah profil | Buka data usaha seperti di [L05 · Profil awal dan pilihan usaha](#l05-profil-awal-dan-pilihan-usaha). Perubahan identitas login tidak termasuk dalam formulir ini. |
| Simpan profil | Validasi perubahan. Setelah berhasil, muat ulang nama, wilayah, pasar dan acuan harga yang terdampak. Periksa ulang rencana terkait. |
| Ganti usaha | Tampil hanya jika pengguna memiliki beberapa akses. Buka [L05 · Profil awal dan pilihan usaha](#l05-profil-awal-dan-pilihan-usaha). Hindari membawa isian usaha lama ke usaha baru. |
| Batas minimum stok / Lihat notifikasi | Buka pengaturan atau daftar kejadian di [L25 · Notifikasi dan batas minimum](#l25-notifikasi-dan-batas-minimum). |
| Keluar | Akhiri sesi, bersihkan informasi privat di perangkat, dan kembali ke [L02 · Masuk](#l02-masuk). |

**Perlu BE.** Pastikan operasi baca dan ubah profil usaha tersedia. Jangan menawarkan pengelolaan cabang, undangan anggota, atau hapus akun permanen tanpa keputusan tim.

## L25 Notifikasi dan batas minimum

**Alur** [A11](USER-FLOW.md#a11-mengatur-pengingat-dan-menindaklanjuti-perubahan) · [A12](USER-FLOW.md#a12-mengganti-usaha-dan-keluar-dengan-aman) · **Kebutuhan** K10 · **Wireframe** W11 · [Indeks](#indeks-layar)

**Isi.** Lonceng menunjukkan jumlah **kejadian aktif** dalam usaha yang sedang dibuka. Setiap pesan memiliki penyebab, waktu, objek yang terkena dampak, dan tujuan. Tampilkan aturan per bahan, satuan, batas minimum, serta sakelar pengingat sesuai dukungan BE.

| Tombol atau kontrol | Hasil |
|---|---|
| Lonceng / Lihat notifikasi | Buka daftar kejadian aktif. Dua peristiwa aktif berarti angka 2 walaupun keduanya telah dibuka. |
| Lihat kebutuhan dapur / Lihat pesanan | Buka [L09 · Dapur dan stok bahan](#l09-dapur-dan-stok-bahan) atau [L13 · Pesanan pelanggan](#l13-pesanan-pelanggan) pada objek yang dimaksud. |
| Lihat risiko / Tinjau draf | Buka [L08 · Detail risiko pasar](#l08-detail-risiko-pasar) atau [L20 · Draf dan keputusan pemilik](#l20-draf-dan-keputusan-pemilik). Bila saran berubah, jelaskan perbedaan dan minta keputusan baru jika perlu. |
| Batas minimum stok / Atur pengingat | Pilih bahan dan masukkan ambang tidak negatif dalam satuan bahan. Beri penjelasan bahwa cadangan belanja adalah pengaturan yang berbeda. |
| Aktifkan atau matikan → Simpan batas | Kirim aturan baru. Tampilkan status aktif atau nonaktif sesudah server mengonfirmasi. Bila gagal, tunjukkan bahwa perubahan belum tersimpan. |

**Cek.** Pemeriksaan berjalan di server saat web ditutup. Satu kejadian tidak boleh memicu dua peringatan untuk usaha yang sama. Jika tidak ada kejadian, tampilkan “Tidak ada peringatan aktif”. Jika data gagal dimuat, jangan menyimpulkan jumlah nol. Tidak ada janji pengiriman SMS, WhatsApp, atau email.

## L26 Peninjau informasi pasar

**Alur** [A13](USER-FLOW.md#a13-meninjau-informasi-pasar) · **Kebutuhan** K04 · **Wireframe** W12 · [Indeks](#indeks-layar)

**Akses.** Khusus peninjau yang berhak. Tampilkan antrean informasi pasar dan panel sumber. Peran ini tidak mendapat akses stok, resep, pemasok privat, atau laporan UMKM.

| Tombol atau kontrol | Hasil |
|---|---|
| Wilayah / Bahan / Status | Saring berdasarkan pilihan. Status mencakup menunggu, terverifikasi, ditolak, dan kedaluwarsa. |
| Pilih informasi | Buka komoditas, wilayah, ringkasan, tanggal kejadian, sumber, tanggal publikasi, waktu pembaruan, masa berlaku, dan keputusan yang sudah ada. |
| Buka dokumen asli | Tampilkan rujukan yang dapat diperiksa. Jika sumber tidak dapat dipastikan, tahan verifikasi. |
| Alasan keputusan → Verifikasi | Periksa kelengkapan bukti dan alasan. Simpan keputusan beserta waktu dan identitas peninjau dari server. Hanya informasi relevan yang masih berlaku dapat muncul di [L08 · Detail risiko pasar](#l08-detail-risiko-pasar). |
| Alasan keputusan → Tolak | Minta alasan dan simpan penolakan. Informasi ini tidak boleh dipakai sebagai risiko aktif. |
| Batal | Kembali tanpa mengubah status. |

**Cek.** Jika informasi sudah diputuskan oleh orang lain, muat hasil terkini. Jika akun tidak berhak, hentikan akses termasuk dari tautan langsung. Antrean dan penyimpanan keputusan perlu operasi BE terpisah dari daftar risiko aktif.

## L27 Kondisi layar dan penanganan gagal

**Alur** [A01](USER-FLOW.md#a01-membuka-akun-dan-memilih-usaha) · [A02](USER-FLOW.md#a02-mengecek-harga-tanpa-mengisi-stok) · [A06](USER-FLOW.md#a06-meminta-rencana-kepada-agen) · [A08](USER-FLOW.md#a08-merevisi-menolak-atau-menyetujui-draf) · [A09](USER-FLOW.md#a09-mencatat-kiriman-sebagian-sampai-selesai) · [A12](USER-FLOW.md#a12-mengganti-usaha-dan-keluar-dengan-aman) · **Kebutuhan** K01–K10 · **Wireframe** W01–W13 · [Indeks](#indeks-layar)

| Kondisi | Pesan dan aksi yang diharapkan |
|---|---|
| Sedang memuat | Tampilkan status atau kerangka isi. Jangan mengisi angka fiktif. Cegah kirim ganda. |
| Kosong | Sebutkan apa yang belum ada dan tombol relevan, misalnya **Tambah bahan pertama** atau **Ubah periode**. |
| Berhasil | Tampilkan hasil nyata dan langkah berikutnya. Jangan memunculkan notifikasi sukses sebelum server mengonfirmasi. |
| Data kurang atau lama | Tampilkan tanggal dan alasan. Untuk harga, pertahankan riwayat sah tanpa prediksi yang tidak layak. |
| Koneksi gagal | **Coba lagi** memuat ulang bagian yang gagal. Untuk tindakan simpan, cek hasil dahulu. Pertahankan isian yang tidak sensitif dan masih cocok dengan usaha aktif. |
| 401 · Sesi habis | **Masuk kembali** ke [L02 · Masuk](#l02-masuk). Periksa ulang hak dan hasil transaksi sebelum melanjutkan. |
| 403 · Akses ditolak | Hentikan proses, sembunyikan data privat, tawarkan **Kembali** ke ruang yang diizinkan. |
| 409 · Versi lama | Untuk `STALE_PLAN`, tampilkan **Buka versi terbaru** di [L20 · Draf dan keputusan pemilik](#l20-draf-dan-keputusan-pemilik). Perlihatkan perbedaan dan minta keputusan baru. |
| 409 · Kunci sama, isi berbeda | Jangan menimpa tindakan sebelumnya. Periksa catatan dan tunjukkan perbedaan. Identitas baru hanya untuk tindakan baru yang disengaja. |
| 422 · Data tidak valid | Tandai kolom dan satuan, beri contoh koreksi, lalu izinkan menyimpan ulang setelah diperbaiki. |
| 429 · Batas layanan | Jelaskan batas dan waktu coba kembali jika tersedia. Jangan memulai proses berulang otomatis. |
| 503 · Layanan tidak tersedia | Buka data yang masih sah, cek proses lama, dan tawarkan [L15 · Formulir rencana manual](#l15-formulir-rencana-manual). Bila semua layanan gagal, jelaskan bahwa penyimpanan belum dapat dipastikan. |

## L28 Galeri dan simulasi

**Alur** [A01](USER-FLOW.md#a01-membuka-akun-dan-memilih-usaha) · [A02](USER-FLOW.md#a02-mengecek-harga-tanpa-mengisi-stok) · [A06](USER-FLOW.md#a06-meminta-rencana-kepada-agen) · [A09](USER-FLOW.md#a09-mencatat-kiriman-sebagian-sampai-selesai) · **Kebutuhan** K01–K10 · **Wireframe** W01–W13 · [Indeks](#indeks-layar)

**Khusus preview.** Ini pemetaan untuk meninjau desain Original atau Premium. Halaman produksi memakai data usaha dan hak akses sebenarnya. Gunakan padanan berikut saat melihat 31 pilihan di galeri Premium.

| Kelompok dalam galeri | Menu dan tujuan |
|---|---|
| Akses dan profil · 6 | Halaman awal [L01 · Halaman awal](#l01-halaman-awal), Masuk [L02 · Masuk](#l02-masuk), Daftar [L03 · Daftar](#l03-daftar), Lupa kata sandi [L04 · Lupa kata sandi](#l04-lupa-kata-sandi), Profil awal [L05 · Profil awal dan pilihan usaha](#l05-profil-awal-dan-pilihan-usaha), Beranda baru [L06 · Beranda](#l06-beranda). |
| Kegiatan harian · 8 | Beranda [L06 · Beranda](#l06-beranda), Harga [L07 · Harga dan prediksi tujuh hari](#l07-harga-dan-prediksi-tujuh-hari), Dapur [L09 · Dapur dan stok bahan](#l09-dapur-dan-stok-bahan), Resep [L10 · Resep dan takaran](#l10-resep-dan-takaran), Pemakaian [L11 · Pemakaian dan kerusakan](#l11-pemakaian-dan-kerusakan), Riwayat stok [L12 · Riwayat stok](#l12-riwayat-stok), Pesanan [L13 · Pesanan pelanggan](#l13-pesanan-pelanggan), Pemasok [L14 · Pemasok dan penawaran](#l14-pemasok-dan-penawaran). |
| Belanja dan akun · 9 | AI Agent Center [L16 · AI Agent Center](#l16-ai-agent-center), Riwayat agen [L21 · Riwayat agen dan keputusan](#l21-riwayat-agen-dan-keputusan), Draf belanja [L20 · Draf dan keputusan pemilik](#l20-draf-dan-keputusan-pemilik), Penerimaan [L22 · Penerimaan barang](#l22-penerimaan-barang), Laporan belanja [L23 · Laporan belanja](#l23-laporan-belanja), Akun [L24 · Akun dan profil usaha](#l24-akun-dan-profil-usaha), Notifikasi dan Batas minimum stok [L25 · Notifikasi dan batas minimum](#l25-notifikasi-dan-batas-minimum), Peninjau pasar [L26 · Peninjau informasi pasar](#l26-peninjau-informasi-pasar). |
| Kondisi khusus · 8 | Sedang memuat, Gagal memuat, Akses ditolak [L27 · Kondisi layar dan penanganan gagal](#l27-kondisi-layar-dan-penanganan-gagal). Data kurang dan Harga kedaluwarsa [L07 · Harga dan prediksi tujuh hari](#l07-harga-dan-prediksi-tujuh-hari). Klarifikasi agen [L17 · Klarifikasi agen](#l17-klarifikasi-agen), Proses agen dan Gangguan agen [L18 · Progres dan gangguan agen](#l18-progres-dan-gangguan-agen). |

| Tombol latihan | Fungsi saat meninjau desain |
|---|---|
| Semua tampilan / Halaman awal / Kembali ke beranda | Buka galeri atau pindah layar tanpa melakukan transaksi. |
| Atur ulang contoh / Mulai ulang contoh | Pulihkan hanya data latihan. Tidak boleh menghapus data usaha. |
| Kondisi data contoh / Gunakan data terkini / Tampilkan hasil | Pindah antara contoh data kurang, lama, dan lengkap atau menampilkan contoh hasil pemuatan. |
| Uji gangguan / Batalkan simulasi | Peragakan kegagalan atau hentikan animasi simulasi agen. Tidak membatalkan pekerjaan server. |
| Lihat contoh kiriman / Coba formulir pada data contoh | Peragakan formulir memakai rencana contoh yang sudah disetujui. Produksi wajib memeriksa persetujuan nyata. |
| Buka sumber contoh / Peninjau | Tampilkan dokumen ilustrasi atau contoh peran. Tidak memberikan hak akses nyata. |

**Batas latihan.** Contoh ayam pada preview tidak membatasi produk ke satu bahan, satu menu, atau satu usaha. Hasil nyata harus datang dari layanan yang sesuai. Halaman lupa kata sandi masih usulan. Formulir manual tetap perlu tersedia ketika AI terganggu, meski tidak punya pintasan sendiri di galeri.

## Catatan integrasi

Acuan awal ada di tab 10 Google Docs. Kolom tengah berisi operasi yang **tertulis di rancangan**. Ketersediaan layanan perlu diuji terpisah. Awalan untuk data usaha adalah `/v1/businesses/{id}` kecuali jalur yang sudah diawali `/v1/`. Identitas usaha harus diperiksa server.

| Layar | Sudah ditulis di tab 10 | Yang masih perlu dicocokkan dengan BE |
|---|---|---|
| Akun dan profil | `POST /v1/businesses` untuk nama, wilayah, dan pasar. Login melalui Supabase Auth. | Jenis usaha, zona waktu, anggaran opsional, peran, daftar dan perubahan profil, bahan pantauan. Lupa kata sandi masih usulan. |
| Harga | `GET /prices` dan `GET /forecasts` memakai `series_id` serta tanggal. | Cara memilih seri yang tersedia, dukungan satuan, data lama, kisaran, tingkat keyakinan, alasan, versi model dan data yang belum diuji. |
| Risiko dan peninjau | `GET /signals` untuk risiko aktif menurut wilayah dan bahan. | Cara membaca antrean, mencatat keputusan peninjau, alasan, masa berlaku, sumber, pelaku dan waktu. |
| Dapur dan Beranda | Baca atau tambah lewat `/ingredients`, `/recipes`, `/orders`, `/suppliers`, `/quotes`. Koreksi memakai `PATCH` pada objek. `POST /movements` untuk perubahan saldo. | Saldo awal, satuan dan konversi, baca riwayat, ringkasan beranda, pesanan aktif, waktu siap, versi resep, batas minimum dan cadangan. |
| Agen | `POST /agent-runs` mengembalikan 202 dan `run_id`. `GET /agent-runs/{run}` untuk perkembangan atau hasil. | Cara menjawab klarifikasi, memuat daftar proses, membuka tiga pilihan lengkap, membedakan mode stok saja, dan cek ulang setelah gagal. |
| Draf | `GET` atau `PATCH /plans/{plan}`. `POST /plans/{plan}/decision` membawa keputusan `approve` atau `reject` dan versi. | Cara memilih rencana dari daftar, mengambil perbedaan antarversi, riwayat keputusan dan pemeriksaan manual ketika AI gagal. |
| Penerimaan dan laporan | `POST /receipts` dan `GET /reports`. | Rujukan pengiriman, pengecekan hasil transaksi, sisa per bahan, waktu dan ongkir aktual per kiriman, acuan pasar saat penerimaan. |
| Notifikasi | `GET` atau `PATCH /alerts` untuk aturan pengingat. | Cara membaca kejadian aktif, jumlah pada ikon dan tujuan tiap pemberitahuan. Aturan pengingat dan daftar kejadian adalah dua data berbeda. |

**Aturan pengiriman.** Satu tindakan agen, keputusan, atau penerimaan memakai satu kunci unik (`Idempotency-Key`). Saat hasil belum jelas, periksa proses lama. Jika harus mengirim ulang permintaan identik, pakai kunci sama. Pesanan tambahan juga perlu dicocokkan menurut ID agar tidak dihitung dua kali. Cegah hasil usaha A muncul saat B aktif, termasuk saat respons A terlambat.

**Batas pekerjaan.** Catat keputusan baru di kontrak API bersama. Jangan membuat alamat API berdasarkan nama tombol. Hapus permanen, filter kategori bahan dan riwayat seluruh aktivitas pengguna belum termasuk. Riwayat stok dan riwayat agen tetap diperlukan. Bentuk sidebar, label tombol, serta cara membuka panel bisa dikerjakan FE lebih dahulu.

## Uji penerimaan

Setiap baris merupakan **target uji, belum dinyatakan lulus**. Pakai dua akun pemilik dan satu peninjau. Kembalikan data awal sebelum setiap kasus terpisah. Simpan bukti yang sudah disamarkan.

| Uji Google Docs | Yang dicoba | Hasil yang harus terlihat |
|---|---|---|
| U01 · K01 | Buat akun A dan B, isi A, masuk ulang, coba akses A dari B termasuk laporan, tautan, dan agen. | A tetap tersimpan, B mulai kosong dan akses lintas usaha ditolak. Peninjau hanya melihat informasi pasar. |
| U02 · K02 | Ganti pasar dan satuan. Sertakan baris tanpa sumber dan seri terlambat. | Pilihan sesuai, baris tanpa sumber tidak dipakai, data lama diberi tanggal. |
| U03 · K03 | Buka seri layak dan seri pendek. Cocokkan keluaran dengan data uji terpisah. | Ada tujuh tanggal berurutan dengan kisaran masuk akal. Seri pendek menampilkan alasan tanpa prediksi palsu. |
| U04 · K04 | Uji cuaca valid, berita ditolak, kebijakan kedaluwarsa dan pindah wilayah. | Hanya risiko relevan, sah dan aktif terlihat. Rujukan bisa diperiksa. |
| U05 · K05 | Dari 7 kg keluarkan 500 g lalu coba keluarkan 8 kg. | Saldo 6,5 kg. Pengeluaran kedua ditolak tanpa mengubah saldo. |
| U06 · K06 | Dua menu ayam, 50 porsi tanpa menu, lalu pilih resep 70 g dan kirim ulang ID pesanan. | Muncul pertanyaan. Tambahan tepat 3,5 kg. Satu draf untuk satu permintaan yang sama dan jejak fungsi server tersedia. |
| U07 · K07 | Jalankan contoh [A07 · Membandingkan pilihan dan membaca hitungan](USER-FLOW.md#a07-membandingkan-pilihan-dan-membaca-hitungan), ubah waktu tiba dan kecilkan kapasitas. | Butuh 10,5 kg. Opsi terlambat ditolak. Tawarkan bertahap bila sesuai atau jelaskan kendala. |
| U08 · K08 | Ubah ongkir dari Rp2.500 menjadi Rp2.501. Uji versi lama, akun lain, dan rencana ditolak. | Batas Rp700.000 boleh. Kelebihan Rp1, versi lama dan keputusan tidak sah ditolak. Persetujuan tidak menambah stok. |
| U09 · K09 | Terima 8 kg, ulangi kunci yang sama, terima 2,5 kg dengan kunci baru. | Stok berturut-turut 15, 15, dan 17,5 kg. Laporan pertama mencatat Rp314.500 dan selisih bahan Rp2.000 lebih mahal. |
| U10 · K10 | Aktifkan pengingat. Tutup web, jalankan dua pemeriksaan atas kejadian sama, lalu matikan dan uji kejadian baru. | Satu notifikasi awal, tidak ada peringatan baru sesudah dimatikan. |
| U11 · N02 | Bersama BE, uji 100 permintaan stok dan grafik tersimpan saat 10 pengguna aktif. | Target sedikitnya 95 berhasil dalam dua detik. Ukur agen terpisah. |
| U12 · N03 | Simulasikan agen lebih dari 30 detik dan layanan AI gagal. | Muncul cek status, tidak ada draf ganda, harga tersimpan serta formulir manual tetap dapat dibuka. |
| U13 · N04 | Daftar, lihat grafik, revisi dan putuskan draf di lebar 360 dan 1280 piksel serta dengan keyboard. | Fokus terbaca, tombol terjangkau, grafik punya teks, nama usaha dan biaya tidak terpotong. |
| U14 · N05–N06 | Bersama BE, periksa versi model, tanggal, pelaku, log, batas AI, HTTPS, dan uji pemulihan data sintetis. | Bukti keputusan lengkap, tidak ada rahasia di log, batas bekerja, jumlah catatan dan saldo pulih sesuai acuan. |

Catat nomor uji, tanggal, versi aplikasi, penguji, hasil aktual, status, bukti dan nomor perbaikan. Tunda rilis jika masih ada data usaha tercampur, hitungan stok atau biaya salah, akses tanpa izin, atau alur utama terputus.

## Memakai panduan di OpenCode

Contoh permintaan untuk satu pekerjaan yang bisa dimulai tanpa server.

> Baca aturan proyek, alur A02 dan layar L07–L08. Buat tampilan Harga di folder prices dengan data contoh. Sertakan tujuh tanggal, rentang harga, sumber, tabel, dan kondisi data lama atau tidak cukup. Uji perubahan pasar dan akses keyboard. Jangan mengarang API. Laporkan hasil dan ketergantungan ke BE.

Untuk tugas berikutnya, pilih nomor layar dari indeks dan sertakan kode uji yang relevan. Konvensi folder mengikuti panduan FE. Nama modul pada indeks berada di bawah `src/features/` kecuali `layouts`, `components/shared`, dan `mocks` yang langsung di bawah `src/`.

## Acuan tim

Google Docs, *Buku Besar Lomba* · pembacaan 23 Desember 2026

- Web Restcok UMKM
- Rincian
- 05 · Fitur dan kebutuhan
- 07 · Alur pengguna
- 10 · API
- 11 · AI Agent
- 13 · UI dan UX
- 15 · Pengujian

Rujukan pendamping meliputi Wireframe Kolektif AI 1.1, checklist integrasi FE–BE, panduan struktur FE, aturan coding, dan preview desktop. Gunakan cakupan produk di tab 05, rincian perilaku di tab 07, 11 dan 13, serta hasil yang harus diuji di tab 15. Contoh angka hanya untuk latihan. Teks tombol dan pengelompokan layar dapat disesuaikan dengan desain yang dipilih tim.
