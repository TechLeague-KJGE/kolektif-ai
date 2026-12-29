# Kolektif AI · Struktur folder frontend

Panduan tim FE dan OpenCode untuk aplikasi web Kolektif AI. Fokus awalnya desktop. Tata letak tetap bisa menyesuaikan layar browser yang lebih kecil.

**Aturan utama** — Mulai dari fitur yang sedang dikerjakan. Simpan kode di dekat halaman yang memakainya. Pindahkan bagian yang sama ke folder bersama saat fitur lain juga membutuhkannya.

## 1. Peta proyek

Akar frontend di monorepo tim adalah `apps/web/`. Peta ini menunjukkan struktur tujuan. Tambahkan folder ketika dipakai.

```text
apps/web/
  docs/
    STRUKTUR-FE.md
    CODING-CONVENTIONS.md
    SPESIFIKASI-FITUR-FE.md
    DESIGN.md (setelah pilihan desain disetujui)
    USER-FLOW.md
    API.md (bila diperlukan, rujuk kontrak bersama)
  public/
  src/
    app/
      App.tsx
      router.tsx
      providers.tsx
    assets/
    components/
      ui/
      shared/
    features/
      landing/
      auth/
      businesses/
      dashboard/
      prices/
      kitchen/
        inventory/
        recipes/
        orders/
        suppliers/
      ai-agent/
      shopping/
      receiving/
      reports/
      notifications/
      settings/
      market-review/
    layouts/
    lib/
      http.ts
      supabase.ts
      format.ts
      utils.ts
    mocks/
    styles/
      globals.css
    main.tsx
  .env.example
  .gitignore
  AGENTS.md
  README.md
  components.json
  index.html
  package.json
  package-lock.json
  tsconfig.json
  vite.config.ts
```

Ini peta tujuan proyek. Buat folder saat ada file pertama yang perlu disimpan. Pertahankan juga file konfigurasi bawaan Vite, TypeScript, ESLint, dan Prettier sesuai hasil setup.

## 2. Tempat menyimpan kode

| Lokasi | Fungsinya | Contoh |
|---|---|---|
| `docs/` | Panduan yang dibaca tim dan OpenCode. | Alur pengguna, kesepakatan API, struktur FE, dan pedoman desain setelah dipilih. |
| `public/` | File yang perlu diakses langsung lewat alamat tetap. | Ikon tab browser `favicon.svg`. |
| `src/` | Semua kode utama aplikasi React. | Halaman, tampilan, dan pengambilan data. |
| `src/app/` | Menghubungkan seluruh aplikasi. | `App.tsx` menyatukan aplikasi, `router.tsx` mengatur alamat halaman, `providers.tsx` menyediakan TanStack Query, sesi, dan pilihan usaha. |
| `src/assets/` | Gambar dan font yang dipanggil dari kode. | Logo Kolektif AI, ilustrasi keranjang, dan DM Sans. |
| `src/components/ui/` | Komponen dasar yang bisa digunakan di mana saja. | Tombol, input, dan dialog dari shadcn/ui. |
| `src/components/shared/` | Komponen yang dipakai beberapa fitur Kolektif AI. | Tampilan data kosong, pesan gagal, dan pemilih rentang tanggal. |
| `src/features/` | Halaman dan kode khusus tiap fitur. | Harga, Dapur, dan AI Agent Center. |
| `src/layouts/` | Kerangka yang tetap terlihat saat isi halaman berubah. | `AppLayout.tsx`, sidebar, header, dan `AuthLayout.tsx` untuk halaman masuk. |
| `src/lib/` | Alat bantu teknis yang dipakai lintas fitur. | `http.ts` untuk Fetch API, `supabase.ts` untuk koneksi autentikasi, `format.ts` untuk rupiah dan tanggal, serta `utils.ts` untuk fungsi bantu gaya shadcn/ui. |
| `src/mocks/` | Data dan jawaban contoh agar layar bisa dicoba sebelum BE siap. | Dua usaha contoh, data harga lengkap, data lama, dan contoh kegagalan. |
| `src/styles/` | Aturan visual yang berlaku untuk seluruh aplikasi. | Tailwind CSS, warna, font, dan jarak dasar di `globals.css`. |

`src/main.tsx` adalah titik awal yang memasang aplikasi React ke `index.html` dan memuat CSS global. Setiap halaman punya satu tempat di folder fiturnya, sehingga tim tidak perlu membuat salinan di `src/pages/`.

## 3. Isi folder fitur

Nama folder mengikuti istilah dalam kode. Teks yang dibaca pengguna tetap berbahasa Indonesia. Satu folder dapat menampung beberapa halaman, tab, dan kondisi layar.

| Di dalam `src/features/` | Tanggung jawab |
|---|---|
| `landing/` | Halaman pengenalan produk sebelum pengguna masuk. |
| `auth/` | Masuk, daftar, pemulihan kata sandi, dan pengelolaan sesi Supabase Auth. |
| `businesses/` | Profil awal UMKM, daftar usaha yang bisa diakses, pilihan usaha aktif, dan perubahan profil usaha. |
| `dashboard/` | Beranda baru dan beranda berisi ringkasan harga, stok, anggaran, serta saran agen. |
| `prices/` | Pilihan bahan, wilayah, pasar, grafik harga historis dan prediksi tujuh hari, rentang perkiraan, kualitas data, serta risiko pasar. |
| `kitchen/` | Halaman Dapur dan navigasi antartab di dalamnya. |
| `kitchen/inventory/` | Daftar bahan, saldo stok, pemakaian, bahan rusak, riwayat perubahan, dan batas stok minimum tiap bahan. |
| `kitchen/recipes/` | Resep yang memuat beberapa bahan dan takaran per porsi. |
| `kitchen/orders/` | Pesanan pelanggan yang menambah kebutuhan produksi, misalnya 50 nasi ayam untuk besok. |
| `kitchen/suppliers/` | Data pemasok, harga yang ditawarkan, ongkir, dan estimasi waktu tiba. |
| `ai-agent/` | Instruksi pengguna, pertanyaan lanjutan, progres pemeriksaan, pilihan rekomendasi, alasan, riwayat tugas, serta percobaan ulang. |
| `shopping/` | Draf rencana pembelian bahan dari pemasok, rincian biaya, revisi, persetujuan, penolakan, dan riwayat keputusan atas draf. |
| `receiving/` | Pencatatan barang yang benar-benar tiba, termasuk kiriman sebagian, harga aktual, ongkir, dan sisa yang ditunggu. |
| `reports/` | Filter periode, riwayat pengeluaran, dan perbandingan harga beli dengan harga pasar pada tanggal penerimaan. |
| `notifications/` | Daftar pemberitahuan, isi panel lonceng, serta preferensi pengingat. |
| `settings/` | Profil pribadi dan pengaturan akun. Halaman ini dapat menampilkan formulir profil usaha dan preferensi dari fitur terkait. |
| `market-review/` | Antrean informasi pasar serta tindakan menerima atau menolak untuk akun peninjau. |

**Cara membedakan pesanan dan belanja** — Pelanggan memesan 50 nasi ayam di `kitchen/orders/`. Agen menghitung kebutuhan melalui layanan BE dan menyajikan pilihan di `ai-agent/`. Pemilik meninjau rencana pembelian ayam di `shopping/`. Saat kiriman datang, pemilik mencatatnya di `receiving/`. Sesudah BE mengonfirmasi penerimaan, FE mengambil ulang saldo stok, beranda, dan laporan.

## 4. Contoh lengkap untuk satu fitur

Mulai dari satu halaman. Tambahkan subfolder berikut hanya jika dibutuhkan.

```text
src/features/prices/
  pages/
    PricesPage.tsx
  components/
    PriceChart.tsx
    PriceFilters.tsx
  api/
    getPriceForecast.ts
  hooks/
    usePriceForecast.ts
  types.ts
  schemas.ts
  PriceChart.test.tsx
```

| Bagian | Kapan dipakai |
|---|---|
| `pages/` | Untuk layar utuh yang dibuka lewat alamat halaman. `PricesPage.tsx` menyusun filter, grafik, dan pesan status. |
| `components/` | Untuk bagian kecil yang khusus dipakai fitur ini. `PriceChart.tsx` menggambar grafik dengan Recharts. |
| `api/` | Untuk fungsi yang meminta atau mengirim data fitur ini lewat `lib/http.ts`. Selama BE belum siap, fungsi ini dapat mengembalikan contoh dari `src/mocks/`. |
| `hooks/` | Untuk menghubungkan komponen dengan data. `usePriceForecast.ts` menggunakan TanStack Query dan memberi tahu halaman saat data dimuat, berhasil diterima, atau gagal. |
| `types.ts` | Untuk menjelaskan bentuk data TypeScript, misalnya tanggal, harga, dan satuan. |
| `schemas.ts` | Untuk aturan pemeriksaan data menggunakan Zod. Contohnya, formulir memakai React Hook Form dan Zod untuk memeriksa pilihan bahan. Jika tipe sudah bisa diambil dari skema, hindari menulis ulang tipe yang sama. |
| `*.test.tsx` | Untuk pengujian tampilan dengan Vitest dan React Testing Library. Letakkan di dekat kode yang diuji. Contoh uji grafik saat riwayat harga terlalu sedikit. |

**Contoh pekerjaan** — Kalau grafik perlu garis prediksi putus-putus, ubah `PriceChart.tsx`. Kalau format jawaban server berubah, sesuaikan `getPriceForecast.ts` dan tipe atau skema terkait. Kalau BE belum siap, gunakan data contoh berbentuk sama dengan kesepakatan tim.

## 5. File yang perlu dikenali tim

| File | Fungsi |
|---|---|
| `AGENTS.md` | Instruksi untuk OpenCode, termasuk aturan penempatan file dan batas perubahan. |
| `README.md` | Cara memasang, menjalankan, dan menguji proyek. |
| `docs/DESIGN.md` | Pedoman tampilan setelah desain dipilih. |
| `docs/USER-FLOW.md` | Urutan tindakan pengguna dan perpindahan halaman. |
| `docs/API.md` | Rujukan ke kesepakatan FE–BE. Bedakan data yang sudah disepakati dengan contoh sementara. Jika tim memakai OpenAPI, tautkan spesifikasinya di sini. |
| `.env.example` | Contoh nama pengaturan seperti alamat API, tanpa kredensial rahasia. |
| `.gitignore` | Daftar file lokal yang tidak dikirim ke Git, seperti `.env.local`, `node_modules/`, dan `dist/`. |
| `components.json` | Pengaturan shadcn/ui, termasuk lokasi komponen dan fungsi bantu. |
| `package.json` dan `package-lock.json` | Daftar library, perintah proyek, dan versi hasil instalasi npm agar lingkungan tim konsisten. |
| `tsconfig.json` dan `vite.config.ts` | Pengaturan TypeScript dan Vite. Jika tim memakai singkatan jalur seperti `@/` untuk `src/`, samakan pengaturannya di kedua alat. |

## 6. Aturan kerja saat FE dan BE berjalan terpisah

1. **Satu sumber data per fitur.** Beranda boleh memakai fungsi stok dari Dapur. Hindari menyalin permintaan yang sama ke beranda. Komponen bersama tetap menerima data dari halaman yang memakainya.
2. **Pisahkan data contoh.** Gunakan mode contoh saat pengembangan. Saat API asli gagal, tampilkan pesan gagal dan tombol coba lagi. Jangan diam-diam menampilkan data contoh.
3. **Pisahkan setiap usaha.** Sertakan ID usaha pada kunci penyimpanan sementara TanStack Query untuk data milik UMKM. Saat pengguna berpindah usaha, bersihkan pilihan lama dan jangan tampilkan data usaha sebelumnya. BE tetap memeriksa izin setiap permintaan.
4. **Siapkan kondisi layar.** Uji saat memuat, kosong, berhasil, gagal, dan akses ditolak. Untuk harga, tampilkan alasan jika prediksi tidak tersedia. Untuk agen, siapkan kondisi perlu jawaban dan proses berjalan.
5. **Jaga batas tanggung jawab.** BE menentukan prediksi, hasil agen, izin usaha, dan saldo stok resmi. FE menampilkan hasil serta mengirim tindakan pengguna. Persetujuan draf belum menambah stok.
6. **Jangan menambah fitur tanpa kesepakatan.** Jika layar membutuhkan data baru, catat sebagai usulan di dokumen API bersama. Struktur folder ini tidak menetapkan endpoint baru.
7. **Gunakan nama yang konsisten.** Pakai huruf kecil dan tanda hubung untuk nama folder seperti `ai-agent/`, huruf kapital di awal kata untuk komponen seperti `PriceChart.tsx`, serta awalan `use` untuk hook seperti `usePriceForecast.ts`.

## 7. Urutan pengerjaan awal

- [ ] Sambungkan `main.tsx`, `app/`, dan satu kerangka halaman di `layouts/`.
- [ ] Siapkan dua usaha contoh di `mocks/` dengan stok yang berbeda.
- [ ] Hubungkan Beranda ke Harga dengan data contoh. Periksa kondisi data lengkap, kurang, dan gagal.
- [ ] Uji perpindahan usaha. Pastikan stok yang terlihat selalu milik usaha aktif.
- [ ] Lanjutkan Dapur, AI Agent Center, draf belanja, penerimaan, dan laporan sesuai alur pengguna.

Struktur dianggap membantu jika anggota tim bisa menemukan file yang perlu diedit dari nama fiturnya dan dapat mengganti data contoh dengan respons BE tanpa menyusun ulang halaman.
