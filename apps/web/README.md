# Takita · Frontend

Mulai di folder `apps/web` dengan Node.js 24 dan npm. Gunakan `npm ci` setelah clone atau ketika lockfile berubah. Jalankan hanya satu mode web dalam satu waktu.

| Perintah              | Fungsi                                                                                                                                                    |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run dev:mock`    | Menjalankan simulasi lokal di http://localhost:5173 tanpa API, akun, atau berkas .env. Label data contoh ada di sidebar dan header ponsel.                |
| `npm run dev`         | Menggunakan jalur API starter tim. Baca [petunjuk integrasi](../../docs/integrasi.md) jika server tersedia. Tidak ada pengalihan otomatis ke data contoh. |
| `npm run check`       | Memeriksa ESLint, Prettier, pengujian, TypeScript dan build.                                                                                              |
| `npm run check:scope` | Membaca status Git dan perbedaan terhadap origin/main. Berhenti bila terdeteksi perubahan di luar apps/web. Tidak menghapus atau membatalkan apa pun.     |
| `npm run format`      | Merapikan kode FE. Periksa kembali perubahan sebelum commit.                                                                                              |

Di Windows PowerShell, gunakan `npm.cmd` jika `npm` terhalang kebijakan skrip. Jalankan `opencode` dari sini dan baca [panduan kerja](AGENTS.md). Buka [alur](docs/USER-FLOW.md), [spesifikasi layar](docs/SPESIFIKASI-FITUR-FE.md), [struktur](docs/STRUKTUR-FE.md), dan [konvensi](docs/CODING-CONVENTIONS.md).

## Yang dapat diuji sekarang

**Mulai dari [http://localhost:5173/demo](http://localhost:5173/demo)** setelah menjalankan `npm run dev:mock`. Galeri ini membuka seluruh layar operasional, usaha baru, dan peran peninjau tanpa akun asli.

Panduan langkah demi langkah dan peta lengkap file: **[docs/PANDUAN-SIMULASI.md](docs/PANDUAN-SIMULASI.md)**. Catatan untuk mencocokkan API bersama BE: **[docs/API.md](docs/API.md)**.

Alur utama: **Beranda → Tanya Taki → Rekomendasi → Tinjau draf → Setujui → Barang datang → Laporan**. Dua usaha contoh memiliki data berbeda. Persetujuan belum menambah stok; penerimaan sebagian memperbarui stok, sisa kiriman, riwayat, dan laporan.

Data latihan bertahan di memori selama aplikasi terbuka. **Muat ulang tab mengembalikan data awal**, termasuk profil baru. Tanggal latihan tetap **25 Desember 2026**, dengan anggaran minggu **21–27 Desember**. Ini bukan penyimpanan usaha produksi.

### Alamat tampilan

Jalankan `npm run dev:mock`, lalu buka halaman berikut di `http://localhost:5173`:

| Alamat                                            | Tampilan                                                     | File utama di `src/`                           |
| ------------------------------------------------- | ------------------------------------------------------------ | ---------------------------------------------- |
| `/welcome`                                        | Halaman awal Takita, hero Taki, manfaat dan akses demo       | `features/landing/pages/LandingPage.tsx`       |
| `/how-it-works`                                   | Penjelasan alur dari profil hingga penerimaan                | `features/landing/pages/HowItWorksPage.tsx`    |
| `/login`                                          | Pratinjau formulir masuk                                     | `features/auth/pages/LoginPage.tsx`            |
| `/register`                                       | Pratinjau formulir daftar                                    | `features/auth/pages/RegisterPage.tsx`         |
| `/`                                               | Kalkulator dan grafik data contoh                            | `features/shopping/pages/ShoppingDemoPage.tsx` |
| `/demo`                                           | Galeri dan pintu masuk simulasi                              | `features/landing/pages/DemoPage.tsx`          |
| `/onboarding`, `/businesses`                      | Profil awal dan pemilihan usaha                              | `features/businesses/pages/`                   |
| `/dashboard`                                      | Beranda usaha aktif / baru                                   | `features/dashboard/pages/DashboardPage.tsx`   |
| `/prices`                                         | Riwayat, prediksi contoh, faktor risiko                      | `features/prices/pages/PricesPage.tsx`         |
| `/kitchen` dan subhalamannya                      | Bahan, resep, pemakaian, pesanan, pemasok, riwayat           | `features/kitchen/`                            |
| `/ai-agent` dan subhalamannya                     | Obrolan, rekomendasi, klarifikasi, progres, hasil, aktivitas | `features/ai-agent/`                           |
| `/shopping`, `/shopping/new`, `/shopping/:planId` | Daftar, manual, detail, revisi, keputusan                    | `features/shopping/pages/`                     |
| `/receiving`                                      | Kiriman dan penerimaan sebagian                              | `features/receiving/pages/ReceivingPage.tsx`   |
| `/reports`                                        | Laporan aktual dan filter tanggal                            | `features/reports/pages/ReportsPage.tsx`       |
| `/history`                                        | Catatan rencana aktif dan penerimaan                         | `features/reports/pages/HistoryPage.tsx`       |
| `/settings`                                       | Profil usaha dan anggaran                                    | `features/settings/pages/SettingsPage.tsx`     |
| `/notifications`, `/notifications/rules`          | Notifikasi dan batas minimum                                 | `features/notifications/pages/`                |
| `/market-review`                                  | Antrean dan keputusan peninjau contoh                        | `features/market-review/`                      |
| `/forgot-password`                                | Pemulihan akun, tautan valid / kedaluwarsa                   | `features/auth/pages/RecoveryPage.tsx`         |
| `/preview-states`                                 | Memuat, kosong, gagal, sesi habis, akses ditolak, konflik    | `features/landing/pages/PreviewStatesPage.tsx` |

Halaman awal sementara berada di `/welcome` agar URL demo `/` yang dipakai pengujian starter tetap tersedia. Klik logo pada demo untuk membuka halaman awal.

Formulir Masuk, Daftar, dan Pemulihan **hanya memvalidasi isian di browser**. Gunakan data fiktif. Tidak ada kredensial yang dikirim, akun dibuat, email dikirim, atau sesi Supabase dibuka. Setelah validasi, tersedia akses ke galeri atau profil usaha contoh. Di mode API, halaman operasional menjelaskan bahwa integrasi belum tersedia; tidak ada pengalihan diam-diam ke data contoh.

### Lokasi kode

Seluruh kode FE berada di `apps/web/`. Kerangka halaman publik dan akun ada di `src/layouts/`, alamat halaman di `src/app/router.tsx`, komponen bersama di `src/components/shared/`, dan komponen dasar di `src/components/ui/`. Tema dan font berada di `src/styles/globals.css`; aset resmi ada di `src/assets/takita/`. Acuan visualnya adalah ekspor Figma di `umkm/` dan `docs/DESIGN.md`. Pemetaan frame dan penyesuaian: [docs/PENYESUAIAN-FIGMA.md](docs/PENYESUAIAN-FIGMA.md).

### Kalkulator

Tekan **Hitung belanja**. Isian awal menghasilkan 10,5 kg dan sisa Rp0. Ubah ongkir menjadi 2501 dan hitung lagi. Hasilnya melebihi anggaran Rp1.

Kalkulator starter tetap berdiri sendiri. Halaman operasional mengubah stok **simulasi** melalui layanan lokal di `src/mocks/`; tidak mengubah database, melatih model, menjalankan AI, atau menguji otorisasi sungguhan. Pilihan bertahap/tunggu memperlihatkan kondisi belum dapat dinilai ketika bukti jadwal atau penawaran belum lengkap. Uji akses Supabase bawaan hanya muncul pada kalkulator di mode API jika dikonfigurasi.

Periksa perubahan sebelum membuat pull request. Pemeriksaan Git melihat berkas yang terpantau, termasuk berkas baru yang tidak diabaikan. Perintah itu tidak membatasi hak tulis alat secara otomatis.
