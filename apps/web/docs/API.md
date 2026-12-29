# Catatan integrasi FE–BE Takita

**Status: adapter simulasi, bukan kontrak endpoint yang telah disepakati.** Layar dapat dicoba tanpa BE melalui `npm run dev:mock`. API starter pada mode `npm run dev` tetap mengikuti [kontrak bersama yang tersedia](../../../docs/integrasi.md). Dokumen ini berada dalam cakupan FE; tidak mengubah kontrak bersama atau backend.

## 1. Batas sumber data

- `src/lib/demo-api.ts` hanya memuat layanan contoh ketika `MODE === 'mock'`.
- Operasional memakai facade `features/businesses/api/workspaceApi.ts`: `listBusinesses`, `createBusiness`, `getWorkspace`, `sendWorkspaceCommand`. **Nama fungsi bukan URL API.** `Workspace` sementara adalah snapshot untuk memudahkan konsistensi seluruh layar. BE tidak diwajibkan menyediakan endpoint snapshot atau command tunggal.
- Harga memakai `features/prices/api/getPriceForecast.ts`; obrolan memakai `features/ai-agent/api/chatApi.ts`; informasi pasar memakai `features/market-review/api/marketApi.ts`.
- Data masuk diperiksa memakai Zod. Mode API yang belum didukung gagal dengan penjelasan; tidak menggunakan mock sebagai fallback.
- Onboarding memakai `getOnboardingMenus` dan `createBusiness(profile, initialKitchen?)`. Enam template latihan ada di `src/mocks/onboarding.mock.ts`, diakses melalui facade dan diperiksa dengan `onboarding-schema.ts`. Setup awal divalidasi seluruhnya sebelum profil, resep, bahan, dan pergerakan saldo awal disimpan bersama. BE perlu menyepakati transaksi setup/idempotensinya. Pilihan melewati dapur membuat usaha kosong.
- Obrolan dapat mengirim `card` bertipe stok, harga, atau anggaran. UI merender snapshot yang divalidasi, bukan mengambil angka dari teks bebas. Nama tipe kartu ini masih adapter FE, bukan kontrak BE final.
- Tampilan tidak mengimpor fixture langsung. Simulator `src/mocks/workspace-service.mock.ts` menghitung dan menyimpan contoh secara atomik pada salinan data. Algoritme simulasi ini **tidak boleh dipindahkan menjadi validasi otoritatif di FE produksi**.

## 2. Bentuk data yang sedang dipakai FE

Tipe rinci berada di `features/businesses/schemas.ts` dan `commands.ts`. Struktur ini dapat dipetakan atau diganti setelah OpenAPI BE diterima.

| Entitas       | Field dan makna penting                                                                                                                                         |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Profile       | `id`, `name`, `kind`, `city`, `market`, `timezone`, `budget`. `null` berarti anggaran belum diatur, bukan nol.                                                  |
| Ingredient    | Stok, satuan `kg/liter/buah`, pemakaian/hari, cadangan, ambang pengingat, kapasitas, daya simpan. Jumlah maksimal tiga desimal. Tidak ada konversi kg ke liter. |
| Recipe        | Baris unik `ingredientId + quantity` per porsi.                                                                                                                 |
| CustomerOrder | ID stabil, resep, porsi bulat, waktu siap, status, snapshot baris resep. Selesai/batal tidak menjadi stok keluar otomatis.                                      |
| Quote         | Pemasok, bahan, harga, ongkir per kiriman, waktu tiba, masa berlaku. Ongkir `null` dan jadwal `null` berarti belum diketahui.                                   |
| ShoppingPlan  | Nomor, versi, revisi data acuan, periode, pesanan terpilih, baris jumlah/harga, pemasok/jadwal, ongkir, total, alasan tidak layak, riwayat keputusan.           |
| Receipt       | ID transaksi, rencana, waktu aktual, baris jumlah/harga aktual, ongkir sekali, total. Perbandingan pasar boleh `null` dan tidak menghasilkan klaim penghematan. |
| Movement      | Jenis, jumlah bertanda, saldo sebelum/sesudah, alasan, waktu, referensi penerimaan.                                                                             |
| AgentRun      | ID, tujuan, periode, ID pesanan unik, status, langkah, pertanyaan, rujukan draf. Tidak berisi penalaran internal model.                                         |
| PriceSeries   | Wilayah, pasar, bahan, satuan, tanggal riwayat, tujuh tanggal perkiraan, kisaran, sumber, kualitas, alasan, label keyakinan/model.                              |
| MarketSignal  | Wilayah, bahan, kategori, kejadian, sumber/bukti, tanggal publikasi/berlaku, versi, status, alasan, peninjau/waktu keputusan.                                   |

Rupiah berupa bilangan bulat; jumlah berupa angka, bukan teks berformat. Fixture waktu operasional memakai `datetime-local` dan zona usaha. **Integrasi perlu mengubahnya menjadi waktu ber-offset/UTC sesuai kontrak**, bukan menebak zona dari browser. Periode latihan tetap 21–27 Desember 2026; dana tersedia produksi harus berasal dari layanan dan periode yang dikembalikan BE.

## 3. Pemetaan yang dilakukan saat API tersedia

1. Minta spesifikasi OpenAPI atau contoh request/response, status error, serta lingkungan pengembangan tim. Cocokkan dengan layar dan operasi dalam `SPESIFIKASI-FITUR-FE.md`; jangan membuat URL dari nama tombol.
2. Hubungkan Supabase Auth melalui `src/lib/supabase.ts`. Ganti `BusinessContext` simulasi dengan sesi sah serta daftar keanggotaan/peran dari BE. Login, register, recovery, dan guard saat ini hanya pratinjau.
3. Pecah implementasi facade menjadi fungsi API fitur sesuai operasi BE, tetap melalui `src/lib/http.ts`. Query halaman dapat dipecah per fitur agar kegagalan satu layanan tidak mematikan fitur lain. Pertahankan fixture sebagai adapter mode mock.
4. Petakan DTO ke model layar dan validasi dengan Zod. Sesuaikan satuan, ID, null, tanggal, nama status, struktur baris dan pengiriman. Hindari mengambil angka transaksi dari jawaban AI berbentuk teks bebas.
5. Pertahankan query key identitas pengguna + usaha + filter. Batalkan query lama saat berpindah, tutup isian lokal, dan jangan memasukkan hasil usaha lama ke usaha baru. Bersihkan cache privat ketika keluar.
6. Ubah mutasi menjadi operasi nyata dengan `Idempotency-Key`, versi, pembacaan hasil transaksi setelah koneksi putus, dan tanpa pengulangan transaksi otomatis. Simulator receipt sudah memperagakan kunci sama/isi sama serta konflik kunci sama/isi berbeda; ketahanannya belum lintas refresh/perangkat.
7. Setelah penerimaan dikonfirmasi, invalidasi stok, rencana, kiriman, Beranda, riwayat, laporan dan pengingat untuk usaha terkait. Tidak ada pembaruan stok optimistis setelah klik Setujui.
8. Jalankan ulang skenario U01–U14 bersama BE, termasuk dua akun pemilik dan satu peninjau. Tes simulasi tidak membuktikan RLS, transaksi database, otorisasi, atau kualitas prediksi.

## 4. Hal yang perlu disepakati dengan BE

| Area       | Kebutuhan yang belum dipastikan                                                                                                                                                                                                   |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Akun/usaha | Daftar akses, perubahan profil, zona waktu, anggaran/periode, pendaftaran, verifikasi dan tautan pemulihan.                                                                                                                       |
| Harga      | Katalog seri/pasar/satuan, sumber observasi, tanggal cutoff, quality gate, tujuh tanggal, kisaran valid, confidence/reason, model version. Jika tidak layak, tampilkan riwayat sah dan alasan tanpa garis prediksi.               |
| Dapur      | Koreksi saldo + alasan, waktu pencatatan server, riwayat baca, versi resep/pesanan, aturan perubahan satuan. Hapus permanen tidak ditawarkan.                                                                                     |
| Pemasok    | Penawaran multi-bahan/pemasok, ongkir per kiriman, masa berlaku, waktu tiba pasti dan batas pemesanan. Simulator pertama memakai satu pemasok per rencana.                                                                        |
| Agen       | Daftar proses, jawaban klarifikasi ke ID yang sama, polling/SSE/progres nyata, timeout dan cek hasil, format tindakan terstruktur, tiga opsi lengkap. Simulator menahan proses sampai tombol hasil ditekan.                       |
| Rencana    | Snapshot/version/revision, pemeriksaan ulang sebelum keputusan, seluruh pengiriman, biaya belum diketahui, kapasitas dan umur simpan per batch, perbedaan versi, dana yang sudah terikat.                                         |
| Penerimaan | Atomic receipt+movement, sisa per baris, identitas transaksi, lookup hasil setelah respons hilang, aturan over-receipt, mutu, waktu/ongkir aktual, harga pasar pembanding saat tiba.                                              |
| Laporan    | Rentang tanggal lokal, subtotal aktual, ongkir, rincian sisa kiriman, pembanding sepadan dengan sumber. Jangan memakai harga draf sebagai harga pasar tanggal penerimaan.                                                         |
| Notifikasi | Desain terbaru menghitung **belum dibaca**, dokumen lama menghitung **kejadian aktif**. FE simulasi mengikuti desain terbaru. Sepakati unread/active, ID kejadian baru, waktu, read action, aturan tersimpan, penjadwalan server. |
| Peninjau   | Antrean khusus peran, dokumen sumber, keputusan berversi dengan pelaku/waktu, filter publik hanya verified+relevan+berlaku. UI menyembunyikan ruang lain; izin nyata tetap wajib diperiksa BE.                                    |

## 5. Batas simulasi yang sengaja terlihat

- Obrolan adalah respons contoh terstruktur, bukan model AI. Periode transaksi mengikuti isian terstruktur, bukan parsing teks.
- “Beli sekarang” mendapat draf dari simulator. “Beli bertahap” dan “Tunggu” menampilkan data yang perlu dilengkapi; tidak diberi harga/kelayakan rekaan.
- Tidak ada penyimpanan lintas refresh, email, WhatsApp, pemesanan pemasok, pengingat ketika web ditutup, atau perubahan database.
- Galeri 401/403/409/429 adalah preview visual. Guard peran dan konflik versi pada simulator juga bisa dicoba lewat alur nyata, tetapi bukan pengganti otorisasi BE.
- Tidak ada API baru yang dipanggil sebelum kontrak tim tersedia. Integrasi dilakukan sebagai pekerjaan lanjutan setelah spesifikasi dan akses lingkungan uji diberikan.
