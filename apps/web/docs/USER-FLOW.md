# Kolektif AI · Alur pengguna

**Panduan untuk tim FE dan BE · 23 Desember 2026**
Aplikasi web untuk banyak UMKM kuliner. Prioritas pertama adalah membantu pemilik membaca harga lokal tujuh hari ke depan. Jika ingin belanja, pemilik bisa melanjutkan dengan data dapurnya sendiri.

**Cara membaca** — Pilih tujuan di bawah. Tekan nama layar di setiap alur untuk membuka [spesifikasi tampilan dan tombol](SPESIFIKASI-FITUR-FE.md). Nomor L menandai layar atau keadaan layar. Nomor A menandai perjalanan pengguna. Nomor K dan U mengikuti Google Docs.

| Perjalanan | Keputusan atau hasil utama |
|---|---|
| [A01 · Membuka akun dan memilih usaha](#a01-membuka-akun-dan-memilih-usaha) | Masuk sesuai peran dan temukan dua pilihan pertama. |
| [A02 · Mengecek harga tanpa mengisi stok](#a02-mengecek-harga-tanpa-mengisi-stok) | Baca kisaran dan alasan, atau lanjut tanpa prediksi. |
| [A03 · Menyiapkan dapur dan mencatat stok keluar](#a03-menyiapkan-dapur-dan-mencatat-stok-keluar) | Catat penggunaan atau kerusakan tanpa membuat saldo negatif. |
| [A04 · Menyiapkan resep dan pesanan pelanggan](#a04-menyiapkan-resep-dan-pesanan-pelanggan) | Ubah porsi menjadi kebutuhan bahan tepat sekali. |
| [A05 · Membandingkan tawaran pemasok](#a05-membandingkan-tawaran-pemasok) | Periksa harga, ongkir, serta jam tiba. |
| [A06 · Meminta rencana kepada agen](#a06-meminta-rencana-kepada-agen) | Kirim tujuan, jawab pertanyaan, dan pantau tugas. |
| [A07 · Membandingkan pilihan dan membaca hitungan](#a07-membandingkan-pilihan-dan-membaca-hitungan) | Pahami mengapa perlu 10,5 kg dan kapan harus membeli. |
| [A08 · Merevisi, menolak, atau menyetujui draf](#a08-merevisi-menolak-atau-menyetujui-draf) | Periksa versi terbaru dan putuskan sendiri. |
| [A09 · Mencatat kiriman sebagian sampai selesai](#a09-mencatat-kiriman-sebagian-sampai-selesai) | Catat kiriman sebagian tanpa menggandakan stok. |
| [A10 · Memeriksa hasil belanja](#a10-memeriksa-hasil-belanja) | Bandingkan biaya bahan pada tanggal diterima. |
| [A11 · Mengatur pengingat dan menindaklanjuti perubahan](#a11-mengatur-pengingat-dan-menindaklanjuti-perubahan) | Tindak lanjuti satu peringatan per kejadian. |
| [A12 · Mengganti usaha dan keluar dengan aman](#a12-mengganti-usaha-dan-keluar-dengan-aman) | Jaga data setiap usaha tetap terpisah. |
| [A13 · Meninjau informasi pasar](#a13-meninjau-informasi-pasar) | Periksa sumber sebelum risiko diterbitkan. |

## Peta navigasi

Pemilik melihat lima tujuan utama di browser. Di desktop, letakkan di sidebar. Pada layar kecil, kelimanya tetap bisa dijangkau dari navigasi bawah. Tombol cepat di desktop boleh membuka halaman yang sama.

| Tujuan | Yang bisa dilakukan |
|---|---|
| [L06 · Beranda](SPESIFIKASI-FITUR-FE.md#l06-beranda) | Lihat harga, perkiraan stok habis, pesanan, dan rencana yang perlu ditinjau. |
| [L07 · Harga dan prediksi tujuh hari](SPESIFIKASI-FITUR-FE.md#l07-harga-dan-prediksi-tujuh-hari) | Cek harga lokal, prediksi, sumber, dan faktor risiko. Dapur boleh kosong. |
| [L09 · Dapur dan stok bahan](SPESIFIKASI-FITUR-FE.md#l09-dapur-dan-stok-bahan) | Kelola stok, resep, pemakaian, pesanan pelanggan, pemasok, dan riwayat stok. |
| Rencana · [L16 · AI Agent Center](SPESIFIKASI-FITUR-FE.md#l16-ai-agent-center) | Buka AI Agent Center, daftar draf, penerimaan, laporan, atau riwayat agen. |
| [L24 · Akun dan profil usaha](SPESIFIKASI-FITUR-FE.md#l24-akun-dan-profil-usaha) | Perbarui profil, atur pengingat, ganti usaha bila berhak, atau keluar. |

Nama usaha dan lonceng selalu terlihat di ruang pemilik. [L26 · Peninjau informasi pasar](SPESIFIKASI-FITUR-FE.md#l26-peninjau-informasi-pasar) memiliki ruang terpisah untuk memeriksa informasi pasar. Peninjau tidak melihat biaya, stok, resep, laporan, atau permintaan agen milik UMKM.

## A01 Membuka akun dan memilih usaha

**Mulai** di [L01 · Halaman awal](SPESIFIKASI-FITUR-FE.md#l01-halaman-awal). Pengunjung dapat membaca contoh harga atau membuka akun. Contoh tidak dipindahkan ke usaha baru.

```mermaid
flowchart TD
    A["Halaman awal"] --> B{"Punya akun?"}
    B -->|Belum| C["Daftar dan verifikasi bila diminta"]
    B -->|Sudah| D["Masuk"]
    C --> D
    D --> E{"Akses setelah login"}
    E -->|Peninjau| F["Tinjau informasi pasar"]
    E -->|Pemilik| G{"Usaha yang bisa diakses"}
    G -->|Belum ada| H["Lengkapi profil awal"]
    G -->|Satu| I["Buka beranda"]
    G -->|Beberapa| J["Pilih usaha"]
    H --> K["Beranda baru"]
    J --> I
    K --> L["Lihat harga lokal"]
    K --> M["Tambah bahan pertama"]
```

1. Pilih **Daftar usaha** di [L03 · Daftar](SPESIFIKASI-FITUR-FE.md#l03-daftar). Isi nama pemilik, email, kata sandi, dan pengulangan. Bila sesi sudah aktif, lanjut langsung ke pemeriksaan akses. Bila perlu konfirmasi email, ikuti instruksi lalu buka [L02 · Masuk](SPESIFIKASI-FITUR-FE.md#l02-masuk).
2. Untuk pemilik pertama kali, [L05 · Profil awal dan pilihan usaha](SPESIFIKASI-FITUR-FE.md#l05-profil-awal-dan-pilihan-usaha) meminta nama dan jenis usaha, wilayah, pasar acuan, zona waktu, serta anggaran jika sudah ada. Tekan **Simpan dan buka beranda**.
3. Beranda baru [L06 · Beranda](SPESIFIKASI-FITUR-FE.md#l06-beranda) menawarkan **Lihat harga lokal** dan **Tambah bahan pertama**. Pengguna yang hanya ingin melihat harga dapat langsung mengikuti A02.
4. Pemilik lama kembali ke data terakhir. Jika akun punya beberapa akses, tampilkan hanya usaha yang diizinkan. Jika daftar gagal dimuat, tampilkan **Coba lagi**. Jangan membuat usaha kedua karena mengira data kosong.
5. Jika lupa kata sandi, [L04 · Lupa kata sandi](SPESIFIKASI-FITUR-FE.md#l04-lupa-kata-sandi) menjelaskan jalur pemulihan yang masih berupa usulan. Pilihan peran tidak muncul di formulir pendaftaran pemilik.

**Hasil yang diharapkan** — Akun baru benar-benar kosong. Akun lama tidak kehilangan data setelah keluar dan masuk kembali.

## A02 Mengecek harga tanpa mengisi stok

**Pertanyaan pemilik** — “Kalau saya beli ayam tiga hari lagi, kira-kira berapa harganya?”

1. Dari [L06 · Beranda](SPESIFIKASI-FITUR-FE.md#l06-beranda), pilih **Lihat harga lokal** atau **Detail harga**. Bahan yang ditekan dan lokasi usaha diteruskan ke [L07 · Harga dan prediksi tujuh hari](SPESIFIKASI-FITUR-FE.md#l07-harga-dan-prediksi-tujuh-hari).
2. Pilih bahan, wilayah, dan pasar. Periksa satuan, sumber, tanggal harga terakhir, dan waktu pembaruan. Ganti filter berarti memuat rangkaian harga yang sesuai dengan pilihan baru.
3. Baca riwayat, arah perubahan, dan kisaran. Tekan **Lihat tabel tujuh hari dan alasan prediksi** untuk memeriksa nilai tiap tanggal.
4. Buka [L08 · Detail risiko pasar](SPESIFIKASI-FITUR-FE.md#l08-detail-risiko-pasar) untuk melihat alasan suatu risiko relevan. **Buka sumber** menampilkan rujukan. Kembali ke grafik tanpa kehilangan filter.
5. Pengguna boleh berhenti di sini. **Cek waktu beli** membawa bahan dan pasar ke A06. Jika dapur kosong, arahkan ke bagian data yang kurang.

```mermaid
flowchart TD
    A["Bahan, wilayah, pasar"] --> B{"Ada riwayat yang sesuai?"}
    B -->|Tidak| C["Jelaskan cakupan dan tawarkan ubah filter"]
    C --> A
    B -->|Ada| D["Tampilkan harga terakhir dan sumber"]
    D --> E{"Layak diprediksi?"}
    E -->|Ya| F["Grafik, kisaran dan tabel tujuh hari"]
    E -->|Tidak| G["Tampilkan alasan dan riwayat yang valid"]
    F --> H{"Perlu saran belanja?"}
    G --> H
    H -->|Tidak| I["Selesai melihat harga"]
    H -->|Ya| J["Agen memakai data yang layak"]
```

**Jika prediksi tidak tersedia** — Tampilkan alasan khusus, misalnya “Riwayat harga cabai di pasar ini masih terlalu pendek.” Agen masih dapat memakai stok dan harga pemasok yang dikonfirmasi. Hindari kalimat “harga akan turun” saat prediksi tidak layak.

## A03 Menyiapkan dapur dan mencatat stok keluar

1. Tekan **Tambah bahan pertama** atau **Dapur → Stok → Tambah bahan** di [L09 · Dapur dan stok bahan](SPESIFIKASI-FITUR-FE.md#l09-dapur-dan-stok-bahan). Contoh isian ayam 7 kg, pemakaian 3,5 kg per hari, cadangan 3,5 kg, kapasitas 18 kg, daya simpan 3 hari.
2. Tekan **Simpan bahan**. Setelah berhasil, detail dan riwayat stok menunjukkan saldo awal. Jika bahan belum termasuk cakupan prediksi, bahan tetap dapat dicatat.
3. Pilih **Atur batas stok** untuk membuka [L25 · Notifikasi dan batas minimum](SPESIFIKASI-FITUR-FE.md#l25-notifikasi-dan-batas-minimum). Cadangan dipakai dalam hitungan kebutuhan. Batas minimum menentukan kapan pengingat muncul. Keduanya bisa berbeda.
4. Saat memasak, buka [L11 · Pemakaian dan kerusakan](SPESIFIKASI-FITUR-FE.md#l11-pemakaian-dan-kerusakan), pilih ayam, pilih **Dipakai memasak**, isi 500 gram, lalu simpan. Saat bahan rusak, pilih **Rusak atau terbuang**. Masukkan hanya jumlah yang benar-benar keluar.
5. Buka [L12 · Riwayat stok](SPESIFIKASI-FITUR-FE.md#l12-riwayat-stok) dan periksa saldo baru 6,5 kg. Jika mencoba mengeluarkan 8 kg, tampilkan alasan penolakan dan pertahankan 6,5 kg. Periksa juga perubahan di Beranda.

**Catatan** — Pemakaian rutin adalah acuan rencana. Mencatat angka rutin tidak otomatis mengurangi stok. Angka latihan A03 berdiri sendiri. Untuk A04 sampai A10, mulai dari salinan data awal dengan 7 kg. Jangan menambah stok sungguhan untuk mengatur ulang contoh.

## A04 Menyiapkan resep dan pesanan pelanggan

1. Buka [L10 · Resep dan takaran](SPESIFIKASI-FITUR-FE.md#l10-resep-dan-takaran) → **Tambah resep**. Simpan menu Nasi ayam dengan ayam 70 gram per porsi dan bahan lain sesuai resep. Jika bahan belum dibuat, tambahkan dahulu di [L09 · Dapur dan stok bahan](SPESIFIKASI-FITUR-FE.md#l09-dapur-dan-stok-bahan).
2. Di [L13 · Pesanan pelanggan](SPESIFIKASI-FITUR-FE.md#l13-pesanan-pelanggan), pilih **Tambah pesanan**, tentukan resep, 50 porsi tambahan, waktu siap besok, dan status aktif. Lihat total kebutuhan sebelum menyimpan. Ayam untuk pesanan ini sebesar 50 × 70 gram = 3,5 kg.
3. **Lihat detail** membuka pesanan yang sama. Ubah data bila perlu. Pesanan selesai atau dibatalkan tidak ikut sebagai tambahan aktif pada perhitungan berikutnya. Menyelesaikan pesanan tidak otomatis mencatat pemakaian kedua.
4. Pilih **Hitung rencana**. Bawa identitas pesanan ke [L16 · AI Agent Center](SPESIFIKASI-FITUR-FE.md#l16-ai-agent-center). Jika pengguna menyebut lagi 50 porsi yang sama, cocokkan dulu melalui [L17 · Klarifikasi agen](SPESIFIKASI-FITUR-FE.md#l17-klarifikasi-agen). Tambahan tetap 3,5 kg.

**Bedakan** — Pesanan pelanggan menambah kebutuhan produksi. Draf belanja menyusun pembelian dari pemasok. Hanya pencatatan barang datang yang menambah stok pembelian.

## A05 Membandingkan tawaran pemasok

1. Buka [L14 · Pemasok dan penawaran](SPESIFIKASI-FITUR-FE.md#l14-pemasok-dan-penawaran) dari Dapur atau hasil agen. Pilih bahan. Isi pemasok, harga per satuan, ongkir, batas berlaku, dan perkiraan tanggal serta jam tiba. Jika waktu belum pasti, tandai perlu konfirmasi.
2. Bandingkan biaya untuk **jumlah yang sama**, termasuk biaya kirim. Periksa apakah barang tiba sebelum jam produksi dan apakah kapasitas simpan mencukupi.
3. Pilih penawaran yang akan diperiksa. Contoh pemasok murah tiba pukul 13.30 untuk produksi pukul 11.00. Tampilkan keterlambatan walau harganya paling rendah.
4. Buka [L16 · AI Agent Center](SPESIFIKASI-FITUR-FE.md#l16-ai-agent-center) atau kembali ke revisi [L20 · Draf dan keputusan pemilik](SPESIFIKASI-FITUR-FE.md#l20-draf-dan-keputusan-pemilik). Jika tawaran berubah, minta perhitungan baru. Memilih pemasok tidak mengirim pesanan.

**Jika tidak ada tawaran yang lengkap** — Tunjukkan kolom yang perlu dikonfirmasi. Pemilik masih dapat melihat jumlah bahan yang dibutuhkan. Tahan persetujuan sampai biaya dan jadwal jelas.

## A06 Meminta rencana kepada agen

**Contoh permintaan** — “Besok ada tambahan 50 porsi ayam. Siapkan belanja tiga hari dengan anggaran Rp700.000.”

1. Masuk melalui **Buat rencana belanja**, **Cek waktu beli**, **Hitung kebutuhan**, atau **Rencana → AI Agent Center**. [L16 · AI Agent Center](SPESIFIKASI-FITUR-FE.md#l16-ai-agent-center) menampilkan usaha aktif, periode, batas biaya, dan pesanan yang sudah terpilih.
2. Tekan **Jalankan agen** sekali. Server memberi nomor proses. Gunakan nomor yang sama untuk membaca perkembangan di [L18 · Progres dan gangguan agen](SPESIFIKASI-FITUR-FE.md#l18-progres-dan-gangguan-agen).
3. Bila ada dua menu ayam, [L17 · Klarifikasi agen](SPESIFIKASI-FITUR-FE.md#l17-klarifikasi-agen) menanyakan menu. Jika 50 porsi sudah tercatat, pilih pesanan yang dimaksud. Jika 20 porsi adalah tambahan baru, pastikan pengguna melihat apakah total menjadi 70 atau diganti menjadi 20.
4. Tekan **Lanjutkan perhitungan**. Tampilkan langkah yang benar-benar dilakukan server. Pengguna dapat meninjau kembali proses melalui [L21 · Riwayat agen dan keputusan](SPESIFIKASI-FITUR-FE.md#l21-riwayat-agen-dan-keputusan).
5. Buka [L19 · Hasil agen dan tiga pilihan](SPESIFIKASI-FITUR-FE.md#l19-hasil-agen-dan-tiga-pilihan) untuk memeriksa tiga pilihan. Jika semua tidak layak, tampilkan alasan dan **Ubah batasan**. Jika stok cukup, tampilkan kapan perlu memeriksa lagi. Jangan membuat transaksi nol.

```mermaid
flowchart TD
    A["Kirim satu permintaan"] --> B{"Data cukup jelas?"}
    B -->|Belum| C["Tanyakan resep atau pesanan"]
    C --> B
    B -->|Ya| D["Periksa dapur dan harga"]
    D --> E{"Prediksi layak?"}
    E -->|Ya| F["Gunakan kisaran dan risiko aktif"]
    E -->|Tidak| G["Saran berdasarkan stok saja"]
    F --> H["Bandingkan tiga waktu beli"]
    G --> H
    H --> I{"Hasil pemeriksaan"}
    I -->|Stok cukup| J["Tawarkan tanggal cek berikutnya"]
    I -->|Semua terkendala| K["Ubah batasan"]
    K --> B
    I -->|Ada yang layak| L["Simpan draf untuk ditinjau"]
```

**Jika agen lambat** — Setelah 30 detik, tampilkan **Cek status** pada nomor proses yang sama. Jika layanan gagal, pertahankan draf terakhir dan buka formulir manual [L15 · Formulir rencana manual](SPESIFIKASI-FITUR-FE.md#l15-formulir-rencana-manual). Selama memakai data contoh, beri label simulasi. Jangan menampilkan langkah sukses yang belum dilaporkan server.

## A07 Membandingkan pilihan dan membaca hitungan

Buka [L19 · Hasil agen dan tiga pilihan](SPESIFIKASI-FITUR-FE.md#l19-hasil-agen-dan-tiga-pilihan). Contoh ini memakai stok awal 7 kg, kebutuhan tiga hari, dan belum ada kiriman pasti. Angka latihan mengikuti tab 05 dan 11 Google Docs.

| Bagian | Hitungan contoh |
|---|---|
| Pemakaian rutin | 3 hari × 3,5 kg = 10,5 kg |
| Pesanan tambahan | 50 × 70 gram = 3,5 kg |
| Cadangan | 3,5 kg |
| Kebutuhan yang harus dibeli | 10,5 + 3,5 + 3,5 − 7 = **10,5 kg** |

Jika sudah ada kiriman pasti yang tiba sebelum pemakaian, kurangi hanya jumlah yang tepat waktu. Batas bawah jumlah beli adalah nol. Periksa juga saldo tepat sebelum setiap jadwal produksi dan setelah setiap kedatangan.

| Pilihan yang dibuka | Yang dibaca pemilik | Tindakan |
|---|---|---|
| Beli sekarang | 10,5 kg × Rp39.000 = Rp409.500. Tambah bahan lain Rp288.000 dan ongkir Rp2.500. Total Rp700.000. | Jika tiba tepat waktu dan muat, buka draf. |
| Beli bertahap | 7 kg dan 3,5 kg. Dua ongkir Rp2.500 membuat total Rp702.500. | Melebihi anggaran Rp2.500. Ubah harga, jadwal, atau batas biaya. |
| Tunggu | Dua hari rutin perlu 7 kg. Tambahan sebelum kiriman 3,5 kg. Stok hanya 7 kg. | Kurang 3,5 kg. Cari kiriman lebih cepat. |

**Hasil** — Buka **Periksa draf belanja** hanya untuk hasil yang layak. Bila pemasok berubah, kembali ke A05. Saat agen menghitung tanpa prediksi, tampilkan “Saran berdasarkan stok saja” dan hindari ramalan harga.

## A08 Merevisi, menolak, atau menyetujui draf

1. Buka [L20 · Draf dan keputusan pemilik](SPESIFIKASI-FITUR-FE.md#l20-draf-dan-keputusan-pemilik) dari Rencana atau pesan aktif. Cocokkan nama usaha, nomor dan versi, daftar bahan, pemasok, waktu tiba, kapasitas, ongkir per kiriman, total, dan sisa anggaran. **Lihat rincian** menjelaskan subtotal bahan lain.
2. **Revisi** membuka jumlah, jadwal, harga, atau ongkir yang boleh diubah. Tinjau selisih versi lama dan baru setelah server menghitung ulang. Jika pengguna membatalkan penyuntingan, pertahankan versi awal.
3. **Tolak** membuka konfirmasi. Setelah dikonfirmasi, tutup rencana tanpa mengubah stok. Jika berubah pikiran, buat perhitungan baru. Versi yang sudah ditolak tetap ditutup.
4. **Setujui rencana** meminta konfirmasi pemilik. Server memeriksa ulang hak, versi, stok, jadwal, harga, daya simpan, kapasitas, dan biaya. Saat berhasil, status menjadi menunggu kiriman. Pemilik menghubungi pemasok sendiri.
5. Tutup lalu buka kembali aplikasi. Pemilik dapat melanjutkan dari Rencana tanpa perlu meminta agen membuat draf yang sama.

```mermaid
flowchart TD
    A["Periksa draf terbaru"] --> B{"Keputusan pemilik"}
    B -->|Revisi| C["Ubah dan hitung ulang"]
    C --> D["Tampilkan selisih versi"]
    D --> A
    B -->|Tolak| E["Konfirmasi penolakan"]
    E --> F["Rencana ditutup"]
    B -->|Setujui| G{"Izin, versi dan isi valid?"}
    G -->|Versi berubah| D
    G -->|Ada kendala| H["Jelaskan alasan atau hentikan akses"]
    G -->|Ya| I["Simpan keputusan tanpa mengubah stok"]
    I --> J["Pemilik menghubungi pemasok"]
```

**Uji batas** — Pada subtotal Rp697.500 dan anggaran Rp700.000, ongkir Rp2.500 masih diperbolehkan. Jika ongkir berubah menjadi Rp2.501, total menjadi Rp700.001. Tahan persetujuan dan tampilkan “Anggaran kurang Rp1”. Perubahan setelah persetujuan perlu pemeriksaan baru. Simpan jejak keputusan sebelumnya.

## A09 Mencatat kiriman sebagian sampai selesai

Di [L22 · Penerimaan barang](SPESIFIKASI-FITUR-FE.md#l22-penerimaan-barang), pilih rencana yang sudah disetujui dan kiriman yang sesuai. Jika barang belum tiba, tutup halaman. Tidak ada perubahan stok.

| Langkah | Apa yang diisi atau ditekan | Hasil yang perlu terlihat |
|---|---|---|
| 1 | Pilih kiriman pertama. Isi pemasok, tanggal dan jam tiba, 8 kg dari 10,5 kg, harga Rp39.000/kg, serta ongkir aktual Rp2.500. | Pratinjau memperlihatkan 7 + 8 = 15 kg. Saldo tersimpan masih 7 kg. |
| 2 | Tekan **Simpan penerimaan** sekali. | Stok 15 kg. Tersisa 2,5 kg. Kiriman lain masih dapat dicatat. |
| 3 | Jika koneksi terputus, periksa hasil penyimpanan dengan identitas transaksi yang sama. | Pengulangan catatan yang sama tidak menambah stok lagi. |
| 4 | Saat sisanya datang, buat catatan kiriman baru untuk 2,5 kg. Isi biaya aktual kiriman kedua. | Stok 17,5 kg jika belum ada pemakaian lain. Sisa ayam nol. Periksa bahan lain sebelum menyatakan seluruh rencana selesai. |
| 5 | Buka **Lihat laporan** dan **Riwayat stok**. | Jumlah, ongkir, dan waktu sesuai catatan masing-masing kiriman. |

Satu kiriman dapat memuat beberapa bahan. Ongkir dibebankan satu kali per kiriman. Catatan penerimaan dan perubahan stok harus berhasil bersama. Jika status belum jelas, jangan menyimpulkan transaksi gagal lalu membuat kiriman baru.

## A10 Memeriksa hasil belanja

1. Di [L23 · Laporan belanja](SPESIFIKASI-FITUR-FE.md#l23-laporan-belanja), pilih periode yang mencakup tanggal barang tiba. Tekan **Terapkan**, buka kiriman pertama, lalu periksa rincian biaya.
2. Pada 24 Desember, pembelian 8 kg × Rp39.000 = Rp312.000. Harga pasar yang sesuai saat diterima 8 kg × Rp38.750 = Rp310.000.
3. Tampilkan **Rp2.000 lebih mahal dibanding harga pasar**, dihitung sebelum ongkir. Ongkir Rp2.500 membuat total aktual kiriman pertama **Rp314.500**.
4. Jika harga pasar setempat pada tanggal itu tidak ada, tampilkan biaya aktual dan “Harga pembanding belum tersedia”. Jangan memakai harga saat draf dibuat atau memasukkan sisa 2,5 kg yang belum datang.
5. Tekan **Semua tanggal** untuk menghapus filter. Setelah kembali ke [L06 · Beranda](SPESIFIKASI-FITUR-FE.md#l06-beranda), ringkasan memakai stok terakhir.

## A11 Mengatur pengingat dan menindaklanjuti perubahan

1. Di [L25 · Notifikasi dan batas minimum](SPESIFIKASI-FITUR-FE.md#l25-notifikasi-dan-batas-minimum), pilih bahan, isi batas minimum sesuai satuan, aktifkan pengingat yang diinginkan, lalu simpan.
2. Pengguna boleh menutup web. Server mengecek perubahan stok, harga, atau risiko sesuai aturan aktif. Satu kejadian aktif menghasilkan paling banyak satu peringatan untuk usaha tersebut.
3. Saat kembali, buka ikon lonceng. Angka di ikon menunjukkan jumlah kejadian aktif. Membuka pesan tidak otomatis menyelesaikan kejadian.
4. Tekan pesan stok untuk membuka [L09 · Dapur dan stok bahan](SPESIFIKASI-FITUR-FE.md#l09-dapur-dan-stok-bahan), pesan pesanan untuk [L13 · Pesanan pelanggan](SPESIFIKASI-FITUR-FE.md#l13-pesanan-pelanggan), risiko harga untuk [L08 · Detail risiko pasar](SPESIFIKASI-FITUR-FE.md#l08-detail-risiko-pasar), atau perubahan rencana untuk [L20 · Draf dan keputusan pemilik](SPESIFIKASI-FITUR-FE.md#l20-draf-dan-keputusan-pemilik). Periksa perbedaan dan putuskan ulang bila diperlukan.
5. Jika pengingat dimatikan dan disimpan, kejadian baru tidak menghasilkan peringatan untuk aturan itu. Riwayat keputusan tetap tersimpan.

## A12 Mengganti usaha dan keluar dengan aman

Dari [L00 · Navigasi bersama](SPESIFIKASI-FITUR-FE.md#l00-navigasi-bersama) atau [L24 · Akun dan profil usaha](SPESIFIKASI-FITUR-FE.md#l24-akun-dan-profil-usaha), pilih **Ganti usaha** jika ada beberapa usaha yang diizinkan. Periksa nama tujuan sebelum lanjut.

- Jika ada formulir yang belum disimpan, **Tetap di sini** mempertahankan isian. **Lanjut ganti usaha** membuang isian lokal setelah konfirmasi.
- Saat berpindah dari A ke B, kosongkan tampilan privat A, pilihan pesanan, draf, dan notifikasi. Jangan tampilkan angka A sambil memuat B. Hasil A yang terlambat tetap milik A.
- Buka [L06 · Beranda](SPESIFIKASI-FITUR-FE.md#l06-beranda) milik B. Jika akses telah dicabut, kembali ke pilihan yang sah. Jangan menganggap B akun kosong ketika permintaan ditolak.
- Saat menekan **Keluar**, akhiri sesi dan bersihkan data privat. Tombol kembali di browser tidak membuka kembali data privat tanpa sesi. Bila sesi habis di tengah penyimpanan, masuk kembali lalu cek hasil tindakan lama sebelum mengulang.

## A13 Meninjau informasi pasar

Peninjau masuk melalui [L02 · Masuk](SPESIFIKASI-FITUR-FE.md#l02-masuk). Hak peninjau berasal dari akun. Pemilik biasa tidak bisa membuka data antrean lewat alamat langsung.

1. Di [L26 · Peninjau informasi pasar](SPESIFIKASI-FITUR-FE.md#l26-peninjau-informasi-pasar), pilih wilayah, bahan, dan status. Buka satu informasi yang menunggu pemeriksaan.
2. Tekan **Buka dokumen asli**. Cocokkan sumber, waktu publikasi, lokasi, bahan, dan periode berlaku. Catat alasan.
3. **Verifikasi** menyimpan keputusan jika bukti cukup. **Tolak** menyimpan alasan penolakan. Bila bukti belum cukup dan pengguna menutup detail, status tidak berubah.
4. [L08 · Detail risiko pasar](SPESIFIKASI-FITUR-FE.md#l08-detail-risiko-pasar) hanya menampilkan informasi terverifikasi yang relevan dan masih berlaku. Informasi kedaluwarsa, ditolak, atau belum diperiksa tidak menjadi risiko aktif. Verifikasi informasi tidak langsung mengubah angka harga.
5. Jika peninjau lain sudah memutuskan, muat keputusan terbaru. Jangan menimpa keputusan itu tanpa melihat perubahan.

## Saat terjadi kendala

Buka [L27 · Kondisi layar dan penanganan gagal](SPESIFIKASI-FITUR-FE.md#l27-kondisi-layar-dan-penanganan-gagal) untuk aturan tombol dan kondisi layar. [L28 · Galeri dan simulasi](SPESIFIKASI-FITUR-FE.md#l28-galeri-dan-simulasi) membedakan skenario latihan dari tombol untuk pengguna sungguhan.

| Kondisi | Yang dilakukan pengguna | Hasil yang diharapkan |
|---|---|---|
| Data dapur belum lengkap | Tekan **Lengkapi data** lalu kembali. | Konteks bahan, usaha dan tujuan tetap sesuai. |
| Layanan AI gagal | Buka [L15 · Formulir rencana manual](SPESIFIKASI-FITUR-FE.md#l15-formulir-rencana-manual) atau cek status terakhir. | Grafik tersimpan dan isian manual tetap bisa dibuka. |
| Harga tidak tersedia | Ubah pasar atau lanjut berbasis stok. | Tidak ada grafik ramalan palsu. |
| Data berubah ketika mengedit | Muat versi terbaru dan bandingkan. | Keputusan lama tidak diwariskan. |
| Kiriman belum jelas tersimpan | Periksa catatan lama lebih dahulu. | Tidak ada penambahan stok ganda. |

## Cara mencoba bersama tim

Mulai dengan dua akun pemilik yang terpisah, satu akun peninjau, dan data latihan. Uji A01–A02 sebelum memasukkan data Dapur. Lanjutkan A04–A10 dengan stok awal 7 kg. Uji A03 secara terpisah, lalu periksa A11–A13. Buka [daftar uji U01–U14](SPESIFIKASI-FITUR-FE.md#uji-penerimaan) untuk mencatat hasil aktual.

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
