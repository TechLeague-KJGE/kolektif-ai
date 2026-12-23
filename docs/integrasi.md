# Integrasi dan batas demo

## Supabase opsional

1. Gunakan proyek pengembangan kosong. Buka SQL Editor dan jalankan db/migrations/001_businesses.sql sekali.
2. Buat dua akun email terkonfirmasi di Authentication. Di Table Editor buat satu baris businesses per akun dengan owner_id sama dengan UUID masing-masing akun dan nama usaha yang berbeda.
3. Salin .env.example ke .env di apps/api dan apps/web. Isi URL proyek tanpa garis miring akhir dan publishable key proyek yang sama. Gunakan nama variabel persis seperti contoh. Jangan gunakan service role atau secret key. Mulai ulang kedua proses.
4. Di bawah kalkulator buka Uji akses usaha. Masuk sebagai A, lalu B. Setiap percobaan hanya boleh menampilkan usaha miliknya dan sesi lokal berakhir setelah pengecekan. Jika data bercampur, hentikan penggunaan dan periksa kebijakan RLS. API meneruskan token pengguna ke PostgREST. Tanpa konfigurasi endpoint ini memberi 503.
5. Demo harga dan hitungan tetap publik serta tidak menyimpan data. Form login hanya menguji akses. Registrasi, sesi penuh dan perubahan data belum tersedia.

## Deployment percobaan

- Railway menggunakan root apps/api dan Dockerfile di dalamnya. Tetapkan WEB_ORIGINS berisi origin HTTPS frontend tanpa garis miring akhir. Pisahkan beberapa origin dengan koma tanpa spasi. Health check di /health.
- Vercel menggunakan root apps/web, npm ci, npm run build, output dist. Isi VITE_API_URL dengan origin HTTPS backend tanpa /v1 dan tanpa garis miring akhir. Build ulang setelah mengubah variabel VITE_. Semua variabel ini terlihat di browser.
- Tambahkan konfigurasi Supabase di masing-masing layanan bila digunakan. Uji ulang /health, grafik dan simulasi. Jangan gunakan data operasional sebelum kontrol akses dan pengujian selesai.

## Urutan implementasi lanjutan

1. Tambahkan stok per usaha, resep dan pemasok di bawah /v1/businesses/{id}. Terapkan RLS pada tiap tabel dan uji dua akun.
2. Validasi dataset Karawang sebelum memasukkan data nyata. Hubungkan pipeline prediksi dan penjadwalan setelah evaluasi berurutan. CSV di data/sample hanya untuk latihan.
3. Tambahkan POST agent-runs (202), polling, klarifikasi dan idempotensi. Gemini hanya di server untuk menafsirkan permintaan. Validasi hasil dengan fungsi backend. Jangan kirim data sensitif ke model.
4. Pisahkan persetujuan pemilik dari konfirmasi pemasok. Kelompokkan ongkir per kiriman, uji penerimaan parsial serta pembaruan stok atomik sebelum mengaktifkan transaksi.
5. Jalankan U01–U14 sesuai dokumen proyek. Tes starter hanya memeriksa sebagian alur.
