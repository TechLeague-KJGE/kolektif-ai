# Panduan mencoba seluruh tampilan Takita

## 1. Mulai di sini

Dari `apps/web/`, jalankan:

```sh
npm run dev:mock
```

Buka **http://localhost:5173/demo**. Klik **Buka usaha contoh** untuk masuk ke Warung Melati. Tidak perlu email atau kata sandi. Gunakan **Coba usaha baru** untuk profil kosong atau **Coba sebagai peninjau** untuk ruang informasi pasar.

Semua angka adalah data fiktif. Tanggal latihan tetap **25 Desember 2026**; minggu anggaran **21–27 Desember 2026**. Angka pada kalkulator `/` adalah skenario tersendiri dan tidak disalin ke dapur operasional.

Perubahan disimpan di memori tab, bukan database atau localStorage. Pindah halaman memakai menu aplikasi agar latihan tetap berlanjut. **Refresh/muat ulang memulai kembali seluruh contoh**, termasuk menghapus profil latihan baru. Keluar membersihkan sesi simulasi, formulir, obrolan, dan cache tampilan; data layanan contoh tetap tersedia sampai refresh.

## 2. Alur pertama: belanja sampai penerimaan

Mulai dari tab yang baru dimuat, lalu pilih Warung Melati.

1. **Beranda** memperlihatkan ayam 2 kg, cabai 0,4 kg, beras 12 kg, minyak 3 liter. Anggaran minggu ini Rp700.000.
2. Buka **Tanya Taki → Rekomendasi Taki**. Pertahankan 3 hari dan skenario “Hitung kebutuhan”. Tekan **Jalankan simulasi Taki**.
3. Halaman proses sengaja ditahan supaya kondisi memuat dapat ditinjau. Tekan **Cek status / tampilkan hasil simulasi**. Ini menyelesaikan proses contoh yang sama, bukan memanggil model AI.
4. Hasil awal: ayam **2,5 kg × Rp38.500 = Rp96.250**, cabai **0,8 kg × Rp56.000 = Rp44.800**, ongkir Rp0, total **Rp141.050**.
5. Tekan **Tinjau draf**. Periksa usaha, versi, kebutuhan, pemasok, waktu tiba, dan ringkasan biaya. Pilihan bertahap/tunggu ditampilkan beserta data yang masih kurang; simulator tidak mengarang kelayakan atau harga kiriman kedua.
6. Tekan **Setujui rencana → Ya, setujui**. Stok masih **ayam 2 kg dan cabai 0,4 kg**. Rencana belum dikirim ke pemasok.
7. Tekan **Catat barang datang**. Untuk latihan parsial, isi ayam **1 kg**, pertahankan cabai **0,8 kg**, harga contoh, ongkir 0. Tekan **Simpan penerimaan**.
8. Stok menjadi **ayam 3 kg dan cabai 1,2 kg**. Ayam yang ditunggu **1,5 kg**. Laporan mencatat **Rp83.300**.
9. Catat sisa ayam **1,5 kg**, harga Rp38.500, ongkir 0. Stok ayam menjadi **4,5 kg**, status rencana selesai, total laporan **Rp141.050**. Riwayat mencatat dua penerimaan terpisah.

Penerimaan tidak dapat melampaui sisa kiriman atau kapasitas. Jumlah 0 berarti bahan belum diterima kali ini. Ongkir aktual diisi sekali untuk setiap kiriman fisik. Harga pembanding pasar pada tanggal penerimaan belum disediakan fixture, sehingga laporan tidak menyatakan penghematan.

## 3. Menyiapkan dapur dan usaha baru

- **Usaha baru:** galeri → Coba usaha baru → Profil usaha → Menu jualan → Kebutuhan bahan → Stok awal → Anggaran. Enam pilihan menu berisi takaran latihan yang harus ditinjau. Bisa menambah menu/bahan sendiri. Stok awal tetap 0 sampai diisi pengguna; jumlah porsi hanya pratinjau dan tidak otomatis membuat pesanan. Tekan **Buka beranda** untuk menyimpan profil, bahan, resep, dan saldo awal bersama-sama. **Isi dapur nanti** melewati langkah bahan/resep sehingga usaha tetap kosong. Anggaran boleh kosong; kosong bukan nol.
- **Tambah bahan:** Stok dapur → Tambah bahan. Isi satuan, stok, pemakaian rutin, cadangan, batas pengingat, kapasitas, dan daya simpan. Koreksi hasil cek fisik memerlukan alasan dan menghasilkan selisih pada riwayat.
- **Resep:** Menu & resep → Tambah resep. Isikan takaran tiap bahan per porsi. Untuk 70 gram pada bahan kg, isi **0,07** (pada browser yang memakai titik desimal, **0.07**). Kosongkan takaran untuk melepas bahan. Simpan tidak mengurangi stok.
- **Pesanan:** pilih menu, jumlah porsi, waktu siap, dan status. Detail menunjukkan snapshot takaran ketika pesanan dibuat. Edit ID yang sama tidak membuat pesanan ganda. Selesai/batal tidak otomatis mencatat pemakaian.
- **Pemasok:** tambah nama dan penawaran per bahan. Ongkir kosong berarti belum diketahui, nol berarti gratis sudah dikonfirmasi. Jadwal kosong berarti perlu konfirmasi.
- **Pemakaian:** pilih bahan, jumlah dalam satuan bahan, serta alasan. Saldo negatif ditolak dan isian tetap tersedia. Dari stok 7 kg pada Dapur Kenanga, pemakaian 0,5 kg menghasilkan 6,5 kg; mencoba 8 kg selanjutnya ditolak.
- **Ganti usaha:** klik identitas usaha di sidebar → pilih usaha → konfirmasi. Pada ponsel buka menu terlebih dahulu. Formulir lokal ditutup dan cache lama dibersihkan. Dapur Kenanga memiliki ayam 7 kg pada keadaan awal.

## 4. Mencoba kondisi khusus

| Kondisi                                      | Cara mencoba                                                                                                                                       |
| -------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Harga lengkap, kurang, terlambat, atau gagal | Harga bahan → Pasar & kondisi simulasi → Kondisi data contoh. Untuk data lama/kurang, riwayat sah tetap tampil dan prediksi disembunyikan.         |
| Seri lain                                    | Ganti ayam/cabai/beras atau Johar/Klari. Seri beras dan Klari memperagakan data belum cukup.                                                       |
| Pesanan ambigu                               | Rekomendasi Taki → skenario “Minta klarifikasi pesanan”. Pilih pesanan tercatat atau lanjutkan tanpa tambahan. Nomor proses dipertahankan.         |
| Gangguan agen                                | Skenario “Gangguan layanan AI”. Aktivitas menyimpan tugas yang gagal; formulir manual tetap tersedia.                                              |
| Stok atau anggaran berubah setelah draf      | Buat draf, ubah stok/anggaran, lalu buka draf lagi. Persetujuan ditahan; Revisi / periksa ulang membuat versi baru.                                |
| Draf melebihi anggaran                       | Revisi harga atau ongkir hingga total melampaui dana. Tinjau alasan dan kekurangan; tombol setuju tidak muncul.                                    |
| Tolak draf                                   | Tolak → konfirmasi. Tidak ada stok masuk atau kiriman yang dapat diterima.                                                                         |
| Tidak ada transaksi pada tanggal tertentu    | Riwayat → Laporan belanja → Atur periode laporan → isi periode → Terapkan. Semua tanggal mengembalikan daftar. Tanggal akhir sebelum awal ditolak. |
| Notifikasi dan batas stok                    | Atur batas minimum, buka notifikasi, tandai dibaca. Lonceng menghitung belum dibaca, kejadian tetap aktif sampai penyebab selesai.                 |
| Peninjau                                     | Galeri → Coba sebagai peninjau. Buka dokumen fiktif, isi alasan, pilih keputusan. Verifikasi tanpa membuka sumber ditolak.                         |
| Akses terlarang                              | Saat menjadi pemilik, buka `/market-review`. Saat menjadi peninjau, buka `/dashboard`. Data peran lain tidak ditampilkan.                          |
| Tampilan status lainnya                      | Galeri → Kondisi layar. Ada memuat, kosong, gagal, 401, 403, 409, 429, dan berhasil. Ini pratinjau status, bukan kegagalan jaringan produksi.      |
| Pemulihan akun                               | `/forgot-password` → isi email fiktif → pratinjau tautan valid atau kedaluwarsa. Tidak ada email yang dikirim.                                     |

## 5. Di mana kodenya?

Seluruh lokasi berikut relatif terhadap **`apps/web/`**. Edit `src/`, bukan `dist/`.

| Layar / fungsi                                                       | Lokasi utama                                                                                                           |
| -------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| L00 · Kerangka pemilik & menu responsif                              | `src/layouts/OwnerLayout.tsx`                                                                                          |
| L01–04 · Awal, Cara kerja, Masuk, Daftar, Pemulihan                  | `src/features/landing/pages/`, `src/features/auth/pages/`                                                              |
| L05 · Profil awal dan pilihan usaha                                  | `src/features/businesses/pages/`, `components/BusinessForm.tsx`                                                        |
| L06 · Beranda aktif / kosong                                         | `src/features/dashboard/pages/DashboardPage.tsx`                                                                       |
| L07–08 · Harga, prediksi, risiko                                     | `src/features/prices/`, `src/features/market-review/components/MarketRisks.tsx`                                        |
| L09, L11–12 · Bahan, pemakaian, riwayat                              | `src/features/kitchen/inventory/pages/`                                                                                |
| L10 · Menu & resep                                                   | `src/features/kitchen/recipes/pages/RecipesPage.tsx`                                                                   |
| L13 · Pesanan pelanggan                                              | `src/features/kitchen/orders/pages/OrdersPage.tsx`                                                                     |
| L14 · Pemasok dan penawaran                                          | `src/features/kitchen/suppliers/pages/SuppliersPage.tsx`                                                               |
| L15, L20 · Manual, daftar/detail/revisi/keputusan draf               | `src/features/shopping/pages/`, `components/PlanForm.tsx`                                                              |
| L16–19, L21 · Obrolan, tujuan, klarifikasi, proses, hasil, aktivitas | `src/features/ai-agent/pages/`                                                                                         |
| L22 · Kiriman dan penerimaan sebagian                                | `src/features/receiving/pages/ReceivingPage.tsx`                                                                       |
| L23 · Laporan                                                        | `src/features/reports/pages/ReportsPage.tsx`                                                                           |
| L24 · Profil dan anggaran                                            | `src/features/settings/pages/SettingsPage.tsx`                                                                         |
| L25 · Notifikasi dan batas minimum                                   | `src/features/notifications/pages/`                                                                                    |
| L26 · Ruang peninjau                                                 | `src/features/market-review/pages/MarketReviewPage.tsx`                                                                |
| L27–28 · Kondisi layar dan galeri                                    | `src/features/landing/pages/PreviewStatesPage.tsx`, `DemoPage.tsx`                                                     |
| Alamat/rute dan penyedia aplikasi                                    | `src/app/router.tsx`, `src/app/providers.tsx`                                                                          |
| Tema dan font Takita                                                 | `src/styles/globals.css`, `src/assets/takita/`                                                                         |
| Formulir, status, tabel/kartu ponsel, konfirmasi                     | `src/components/shared/EditorForm.tsx`, `WorkspaceUi.tsx`, `ConfirmDialog.tsx`                                         |
| Sesi simulasi dan pemisahan usaha                                    | `src/features/businesses/BusinessContext.tsx`, `hooks/useWorkspace.ts`                                                 |
| Adapter data operasional sementara                                   | `src/features/businesses/api/workspaceApi.ts`, `schemas.ts`, `commands.ts`                                             |
| Data dan simulator lokal                                             | `src/mocks/workspace.mock.ts`, `workspace-service.mock.ts`, `prices.mock.ts`, `chat.mock.ts`, `market-signals.mock.ts` |

Navigasi lokal dipakai untuk subhalaman Dapur dan Taki; revisi/keputusan memakai layar detail yang sama, bukan duplikasi halaman. Modul halaman dimuat melalui rute lazy.

Sidebar mengikuti ekspor Figma: Beranda, Harga bahan, Stok dapur, Rencana belanja, Riwayat, Tanya Taki; Pengaturan di bawah. Di ponsel tersedia lima navigasi bawah. Subhalaman Dapur ada di bawah daftar stok; rekomendasi dan aktivitas Taki dapat dibuka dari ruang obrolan. Pengaturan membuka ringkasan dahulu, lalu **Edit profil** (`?panel=profile`) atau **Anggaran mingguan** (`?panel=budget`).

`/history` menampilkan rencana aktif dan penerimaan aktual. Seusai menyimpan penerimaan, kartu keberhasilan menunjukkan saldo terbaru dan tombol **Catat sisa kiriman** bila belum lengkap. Laporan menampilkan distribusi biaya per bahan dari penerimaan aktual; ongkir tetap dihitung terpisah. Jawaban Taki menampilkan kartu stok, harga, atau anggaran dari snapshot simulasi saat pertanyaan dikirim.

## 6. Pemeriksaan dan batasnya

Jalankan `npm run check`, lalu `npm run check:scope` dari `apps/web/`. Pengujian otomatis mencakup kalkulator lama, formulir akun, pemisahan usaha, data harga, peninjauan sumber, keputusan versi lama, kelebihan Rp1, penerimaan parsial/idempoten, dan penolakan transaksi parsial yang tidak valid.

Pemeriksaan Chrome lokal mencakup 20 rute operasional pada 1280 dan 360 px, alur belanja/penerimaan, usaha baru, resep/pesanan/penawaran, klarifikasi, penolakan, obrolan, pemulihan, akses peran, fokus dialog/menu, serta halaman Harga pada 768/390/640 px. Screenshot pengembangan berada di `node_modules/.cache/takita-review/full/` dan tidak masuk Git.

Belum ada pengujian layanan nyata, banyak pengguna, data ML, pengingat latar belakang, atau pemulihan database. Implementasi bukan pengganti aturan stok/otorisasi BE. Penghitungan bertahap/tunggu, pemasok majemuk, persediaan per batch dan umur simpan per kedatangan harus menggunakan hasil BE nanti. Ikuti [catatan integrasi](API.md).
