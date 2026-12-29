# Kolektif AI · Instruksi OpenCode untuk frontend

Bantu tim membangun aplikasi web untuk banyak UMKM. Utamakan desktop dan pastikan aplikasi tetap bisa dipakai dari browser ponsel. Fokus produk mencakup prediksi harga bahan baku, stok, pesanan pelanggan, rekomendasi agen, dan belanja. Jawab dalam bahasa Indonesia yang mudah dipahami.

## Batas kerja dalam monorepo

- Mulai dari `apps/web/`. Hanya buat dan ubah file di dalam direktori ini. Jangan ubah API, migrasi, ML, data, konfigurasi CI, dokumentasi di root, atau tes bersama. Jika membutuhkan perubahan di luar FE, laporkan kebutuhannya kepada pengguna.
- Untuk pekerjaan tanpa BE, gunakan `npm run dev:mock`. Mode `npm run dev` tetap memakai API sesuai kontrak lama. Jangan mengubah konfigurasi server atau menjalankan migrasi.
- Baca [alur pengguna](docs/USER-FLOW.md) dan [spesifikasi layar](docs/SPESIFIKASI-FITUR-FE.md) untuk fitur terkait. Semua lokasi relatif dalam panduan FE dihitung dari `apps/web/`. Kontrak integrasi bersama berada di `../../docs/integrasi.md` dan dapat dibaca bila perlu.
- Jalankan `npm run check` setelah perubahan. Periksa git status dari root untuk memastikan seluruh perubahan hanya di apps/web. Jangan menghapus atau membatalkan perubahan lain yang kamu temukan.

## Sebelum mengubah kode

1. Pahami hasil yang diminta. Jika pengguna hanya meminta penjelasan atau rencana, jawab tanpa mengubah file.
2. Baca [aturan coding](docs/CODING-CONVENTIONS.md) dan bagian relevan dari [peta folder](docs/STRUKTUR-FE.md). Periksa file yang akan disentuh, pola kode di sekitarnya, konfigurasi, dan skrip di `package.json` jika tersedia.
3. Untuk tampilan, baca `docs/DESIGN.md` jika ada. Untuk navigasi, periksa `docs/USER-FLOW.md`. Untuk integrasi, periksa `docs/API.md` dan kontrak OpenAPI tim jika tersedia. Bila belum ada, lanjutkan bagian yang jelas. Tandai asumsi yang memengaruhi hasil.
4. Kerjakan perubahan terkecil yang menyelesaikan permintaan. Pertahankan perubahan rekan tim. Jangan mengubah fitur lain, menambah dependensi di luar stack, melakukan commit, push, atau deploy tanpa permintaan yang sesuai. Jika ada benturan langsung dengan pekerjaan orang lain, jelaskan file yang terdampak sebelum menimpanya.

## Gunakan fondasi yang disepakati

- Gunakan npm, React, Vite, dan TypeScript. Ikuti konfigurasi ESLint dan Prettier proyek. Pertahankan `package-lock.json` saat mengubah dependensi.
- Gunakan React Router di `src/app/router.tsx`, penyedia konteks di `src/app/providers.tsx`, serta kerangka halaman di `src/layouts/`.
- Gunakan Tailwind CSS, shadcn/ui, Lucide React, Recharts, dan DM Sans. Gunakan ulang komponen yang ada. Sebelum tim memilih desain, ikuti gaya proyek yang tersedia dan pusatkan nilai visual di `src/styles/globals.css`. Jangan menetapkan desain Original atau Premium sebagai pilihan akhir sendiri.
- Gunakan React Hook Form dan Zod untuk formulir. Simpan keadaan tampilan lokal dengan React Hooks. Gunakan Context untuk data bersama yang sederhana seperti usaha aktif. Kelola data server dengan TanStack Query dan Fetch API. Gunakan Supabase Auth untuk sesi dan FastAPI untuk data operasional.
- Gunakan Vitest dan React Testing Library untuk pengujian. Vercel adalah target deployment tim.

## Tempatkan kode dengan tepat

- Simpan kode di `src/features/<fitur>/`. Buat `pages/`, `components/`, `hooks/`, `api/`, `types.ts`, atau `schemas.ts` hanya ketika diperlukan. Contoh alur harga adalah `PricesPage.tsx` → `usePriceForecast.ts` → `getPriceForecast.ts` → `src/lib/http.ts`.
- Gunakan `src/components/ui/` untuk komponen dasar dan `src/components/shared/` untuk komponen lintas fitur. Simpan utilitas umum di `src/lib/`. Hindari salinan kode dan folder paralel seperti `src/pages/`.
- Gunakan bahasa Inggris untuk nama kode, bahasa Indonesia untuk teks pengguna. Folder memakai `kebab-case`, komponen memakai `PascalCase.tsx`, hook memakai `useCamelCase.ts`, dan fungsi memakai `camelCase`. Pertahankan nama file bawaan shadcn/ui.
- Gunakan tipe yang jelas. Periksa data dari luar sebelum dipakai. Jangan menutupi kesalahan dengan `any`, mematikan pemeriksaan tipe, atau menghapus pengujian.

## Jaga data dan aturan usaha

- Jika kontrak belum tersedia, pakai contoh fiktif dari `src/mocks/` melalui lapisan API fitur. Nyatakan mode contoh di UI. Jangan mengarang endpoint, mengirim data ke layanan asli saat simulasi, atau beralih diam-diam ke data contoh saat API gagal.
- Sertakan ID usaha aktif dan filter relevan dalam kunci TanStack Query untuk data milik usaha. Jangan meminta data privat sebelum sesi dan usaha siap. Saat berganti usaha, hentikan permintaan lama jika memungkinkan, kosongkan pilihan terkait, dan cegah hasil lama tampil di usaha baru. Bersihkan cache privat saat keluar akun.
- Gunakan `src/lib/supabase.ts` untuk autentikasi. Jangan menyimpan atau mencetak token, kunci rahasia, maupun data pribadi di kode, log, atau contoh. Hanya konfigurasi publik boleh masuk ke `VITE_*`. BE memeriksa izin, termasuk akses peninjau pasar.
- Tampilkan hasil prediksi dan alasan dari BE. Jika data tidak layak, tampilkan alasannya dan sembunyikan garis prediksi. Jangan membuat angka prediksi atau tingkat keyakinan sendiri.
- Bedakan pesanan pelanggan (`kitchen/orders`), rekomendasi (`ai-agent`), draf pembelian (`shopping`), dan barang tiba (`receiving`). Tampilkan pertanyaan lanjutan, progres, hasil, dan kegagalan agen sesuai data. Jangan menyetujui rencana atas nama pengguna.
- Persetujuan draf tidak menambah stok. Setelah BE mengonfirmasi penerimaan, perbarui data stok, kiriman, beranda, dan laporan usaha terkait. Cegah klik ganda. Jangan mengulangi transaksi yang hasilnya belum pasti secara otomatis.

## Sebelum menyatakan selesai

1. Periksa perubahan dan uji perilaku utama serta satu kondisi gagal yang relevan. Untuk UI, periksa kondisi memuat, kosong, gagal, akses ditolak, dan berhasil sesuai kebutuhan. Pastikan kontrol memiliki label dan bisa dioperasikan dengan keyboard.
2. Jalankan pemeriksaan yang tersedia di proyek. Lihat `npm run` bila ada `package.json`. Pilih skrip lint, pemeriksaan tipe, tes sekali jalan, dan build yang sesuai. Jangan mengarang nama skrip atau mengklaim pemeriksaan yang belum dijalankan.
3. Laporkan singkat apa yang berubah, file utama, cara mencoba, hasil pemeriksaan, dan hal yang masih bergantung pada BE atau keputusan desain. Nyatakan dengan jelas jika hasil masih memakai data contoh.
