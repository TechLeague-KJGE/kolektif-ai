# Kolektif AI · Kesepakatan penulisan kode frontend

Tujuan panduan ini sederhana. Siapa pun di tim bisa menemukan kode, memahami isinya, dan melanjutkan pekerjaan temannya. Gunakan bersama [peta folder FE](STRUKTUR-FE.md) dan [aturan OpenCode](../AGENTS.md).

## 1. Mulai dari pekerjaan yang diminta

Misalnya pengguna meminta grafik harga ayam tujuh hari. Mulai di `src/features/prices/`. Lihat dulu apa yang sudah ada. Buat file tambahan jika memang ada tanggung jawab yang perlu dipisahkan.

| Yang akan dikerjakan | Tempatnya |
|---|---|
| Menyusun seluruh layar Harga | `pages/PricesPage.tsx` |
| Menggambar grafik dan kisaran harga dengan Recharts | `components/PriceChart.tsx` |
| Memilih bahan, wilayah, dan pasar | `components/PriceFilters.tsx` |
| Menentukan kapan data diminta, dimuat ulang, atau gagal | `hooks/usePriceForecast.ts` |
| Meminta prediksi dan menyesuaikan bentuk jawaban BE | `api/getPriceForecast.ts` |
| Mendefinisikan tipe dan aturan validasi jika diperlukan | `types.ts` dan `schemas.ts` |
| Menguji perilaku grafik | `components/PriceChart.test.tsx` |

Jika perubahan hanya menyangkut garis grafik, mulai dari `PriceChart.tsx`. Sidebar, login, dan API bisa dibiarkan jika sudah sesuai. Simpan komponen dasar di `src/components/ui/`. Pindahkan komponen khusus ke `src/components/shared/` saat beberapa fitur benar-benar membutuhkannya.

## 2. Beri nama yang menjelaskan tujuan

Gunakan bahasa Inggris untuk nama kode dan bahasa Indonesia untuk teks yang dilihat pengguna. Istilah API yang sudah disepakati tetap mengikuti kontrak BE.

| Jenis | Aturan | Contoh |
|---|---|---|
| Folder | Huruf kecil, pisahkan kata dengan tanda hubung | `ai-agent/`, `market-review/` |
| Komponen React dan halaman | Huruf kapital di awal setiap kata | `StockCard.tsx`, `PricesPage.tsx` |
| Komponen bawaan shadcn/ui | Pertahankan nama bawaan | `button.tsx` |
| Hook React | Mulai dengan `use` | `usePriceForecast.ts` |
| Fungsi dan variabel | Awal huruf kecil, kata berikutnya kapital | `formatCurrency`, `activeBusinessId` |
| Fungsi penanganan peristiwa | Awali dengan `handle` | `handleSaveReceipt` |
| Properti untuk aksi | Awali dengan `on` | `onSave`, `onCancel` |
| Nilai benar atau salah | Gunakan `is`, `has`, atau `can` | `isLoading`, `hasStock`, `canApprove` |
| Tipe dan interface | Huruf kapital di awal setiap kata | `PricePoint`, `StockCardProps` |
| Konstanta tetap tingkat modul | Kapital dan garis bawah | `FORECAST_DAYS` |
| Data contoh | Akhiri nama dengan `.mock.ts` | `prices.mock.ts` |
| Pengujian | Letakkan dekat kode yang diuji | `format.test.ts`, `PriceChart.test.tsx` |

Gunakan `.tsx` jika ada tampilan JSX dan `.ts` untuk logika biasa. Untuk harga dan jumlah, cantumkan satuan jika mudah tertukar. Misalnya `pricePerKg`, `receivedKg`, atau pasangan `quantity` dan `unit` jika satuan bisa berbeda.

## 3. Aturan menulis React dan TypeScript

- Gunakan komponen fungsi. Halaman menyusun bagian layar, sedangkan komponen kecil menangani satu bagian yang jelas. Pecah komponen jika sudah sulit dibaca atau ada bagian yang perlu digunakan kembali.
- Gunakan `const` secara umum dan `let` jika nilainya memang perlu diganti. Gunakan nama yang jelas sebelum menambahkan komentar. Komentar paling berguna untuk menjelaskan alasan keputusan bisnis.
- Gunakan tipe yang jelas untuk properti komponen, formulir, dan respons API. Pakai `unknown` untuk masukan yang bentuknya belum diketahui, lalu periksa isinya. Jika Zod sudah menjelaskan bentuk data, ambil tipenya lewat `z.infer`.
- Gunakan React Hooks di tingkat teratas komponen atau hook. Gunakan ID stabil sebagai `key` pada daftar yang bisa berubah urutannya.
- Hitung nilai tampilan sederhana dari data yang sudah ada. Hindari menyimpan dua salinan saldo atau total yang sama. Tampilkan saldo resmi dari BE setelah transaksi selesai.
- Gunakan impor yang sudah didukung proyek. Pakai `@/` hanya jika alias sudah dikenali Vite dan TypeScript. Hapus impor yang tidak terpakai.
- Ikuti ESLint dan Prettier di repository. Jika belum ada pengaturan format, usulan awal tim adalah indentasi dua spasi, tanda petik tunggal di TypeScript, dan tanpa titik koma di akhir pernyataan. Jangan memformat ulang file lain hanya untuk menyesuaikan gaya.

### Contoh kecil yang penting untuk stok

Angka nol berarti bahan habis. Nilai kosong berarti datanya belum tersedia. Pengguna perlu melihat perbedaan ini.

```ts
export function getStockLabel(quantity: number | null, unit: string) {
  if (quantity === null) return 'Data stok belum tersedia'
  if (quantity === 0) return 'Stok habis'

  return new Intl.NumberFormat('id-ID').format(quantity) + ' ' + unit
}
```

| Masukan | Teks yang diharapkan |
|---|---|
| `null` | Data stok belum tersedia |
| `0` | Stok habis |
| `3.5` dan `kg` | 3,5 kg |

Validasi nilai negatif sesuai jenis transaksi sebelum menampilkan saldo. Letakkan fungsi format yang dipakai beberapa fitur di `src/lib/format.ts`.

## 4. Tentukan alat yang tepat untuk setiap kebutuhan

| Kebutuhan | Alat dan tempat |
|---|---|
| Pindah halaman atau membuka alamat langsung | React Router di `src/app/router.tsx` |
| Membuka dialog atau memilih tab sementara | React `useState` di komponen terdekat |
| Mengetahui sesi dan UMKM yang aktif di beberapa halaman | React Context melalui `src/app/providers.tsx` |
| Memuat dan memperbarui data dari BE | TanStack Query di hook fitur |
| Mengirim permintaan data operasional ke FastAPI | Fetch API melalui `src/lib/http.ts` dan fungsi `api/` fitur |
| Login, logout, dan sesi | Supabase Auth melalui `src/lib/supabase.ts` |
| Memeriksa isian dan menampilkan kesalahan | React Hook Form dan Zod |
| Kerangka halaman, sidebar, dan header | `src/layouts/` |

**Cara membaca alurnya.** Pengguna memilih pasar di halaman Harga. Hook mengetahui filter mana yang dipilih. Fungsi API mengambil data. Halaman menampilkan grafik atau pesan yang sesuai. Saat format jawaban server berubah, cek fungsi API dan skemanya terlebih dahulu.

## 5. Aturan data, API, dan banyak UMKM

### Saat BE belum tersedia

- Simpan data fiktif di `src/mocks/`. Buat dua usaha contoh dengan nilai stok berbeda. Catat bentuk data sementara sebagai usulan, termasuk satuan dan arti nilai kosong.
- Hubungkan data contoh melalui fungsi API fitur supaya halaman tetap sama saat integrasi. Tampilkan label **Data contoh**. Pisahkan sumber data di awal permintaan.
- Ketika memakai API asli, periksa status respons, tangani kesalahan, dan tampilkan cara mencoba kembali. Jangan mengganti kegagalan dengan angka contoh. Jangan mengarang URL endpoint atau izin baru.
- Saat menyimpan data, cegah klik ganda. Jika koneksi terputus dan hasil transaksi belum jelas, cek statusnya sebelum mengirim ulang. Validasi akhir dan pencegahan pencatatan ganda juga perlu ditangani BE.

### Saat pengguna mengganti usaha

TanStack Query menyimpan sementara hasil permintaan. Setiap data privat perlu memiliki penanda usaha supaya stok Warung Melati dan Warung Kenanga tidak tertukar.

```ts
export const stockKey = (businessId: string, ingredientId: string) =>
  ['business', businessId, 'stock', ingredientId] as const
```

Ini contoh kunci data di FE. Kunci tersebut tidak menentukan alamat API. Untuk grafik, masukkan semua pilihan yang mengubah hasil, seperti seri harga, pasar, dan rentang tanggal. Sertakan identitas usaha untuk data yang bergantung pada usaha.

1. Tunggu sesi dan usaha aktif sebelum mengambil data usaha.
2. Saat beralih usaha, hentikan permintaan lama jika memungkinkan. Bersihkan formulir dan pilihan lama. Jangan tampilkan isi usaha sebelumnya sambil menunggu data baru.
3. Kaitkan hasil penyimpanan dengan usaha tempat tindakan dimulai. Jangan menaruh hasil yang terlambat di usaha yang baru dipilih.
4. Ketika logout, bersihkan data privat dan pilihan usaha. BE tetap memeriksa apakah pengguna berhak membuka data dan melakukan tindakan.
5. Hanya masukkan konfigurasi publik ke frontend. Jangan menyertakan kunci rahasia Supabase, token pribadi, atau kunci penyedia AI di `VITE_*`, log, mock, dan repository.

## 6. Tampilan yang mudah digunakan

- Gunakan Tailwind CSS, komponen shadcn/ui, Lucide React, dan DM Sans. Pusatkan nilai visual bersama di `src/styles/globals.css`. Ikuti `docs/DESIGN.md` saat tersedia. Selama desain masih dipilih, gunakan komponen yang sudah ada dan hindari mengunci warna di setiap halaman.
- Mulai dari desktop. Uji juga melalui browser layar kecil. Pastikan tombol utama tetap terlihat, tabel dapat dibaca, dan teks tidak terpotong.
- Beri label pada setiap isian dan tombol ikon. Pastikan tombol bisa dijangkau lewat keyboard. Sertakan teks untuk menjelaskan arti warna, misalnya “Stok menipis”.
- Siapkan kondisi memuat, kosong, berhasil, gagal, dan akses ditolak sesuai kebutuhan. Beri tindakan lanjutan yang jelas, misalnya “Coba lagi” atau “Tambah bahan pertama”.
- Gunakan angka untuk perhitungan dan format Indonesia saat ditampilkan. Tulis `Rp38.500/kg` atau `3,5 kg`. Jangan memakai data yang hilang sebagai harga nol.

## 7. Aturan khusus Kolektif AI

| Situasi | Perilaku yang diharapkan |
|---|---|
| Data harga kurang atau kedaluwarsa | Jelaskan kondisi dan waktu pembaruan jika tersedia. Sembunyikan prediksi yang dinyatakan tidak layak. Pertahankan riwayat yang masih valid. |
| Agen perlu informasi tambahan | Tampilkan pertanyaan dan pilihan jawaban dari BE. Tunggu jawaban sebelum melanjutkan proses terkait. |
| Agen masih bekerja atau gagal | Tampilkan progres sebenarnya jika tersedia. Jika hanya ada status menunggu, jangan menciptakan persentase. Saat gagal, pertahankan draf terakhir yang sah. |
| Anggaran kurang | Tampilkan besarnya kekurangan, alasan, dan pilihan yang tersedia. Keputusan tetap di tangan pemilik. |
| Pesanan pelanggan masuk | Catat di `kitchen/orders/`. Kebutuhan produksi dan pembelian dari pemasok adalah dua hal berbeda. |
| Pemilik menyetujui draf | Perbarui status belanja di `shopping/`. Stok belum berubah. Jangan menyetujui versi draf yang sudah digantikan. |
| Kiriman baru tiba sebagian | Catat jumlah aktual di `receiving/`. Setelah BE mengonfirmasi, perbarui kiriman, stok, beranda, dan laporan. |
| Menampilkan perbandingan biaya | Gunakan harga pasar sejenis pada tanggal penerimaan dan tampilkan ongkir terpisah. Jika harga pembanding tidak tersedia, jelaskan keterbatasan itu. |
| Pengguna membuka peninjauan pasar | Sesuaikan navigasi dengan peran dan tangani penolakan dari BE, termasuk saat alamat halaman dibuka langsung. |

## 8. Pemeriksaan sebelum menyerahkan pekerjaan

Pilih pengujian sesuai bagian yang berubah. Gunakan Vitest untuk logika dan React Testing Library untuk tindakan yang dilihat pengguna.

| Uji singkat | Hasil yang harus terlihat |
|---|---|
| Stok usaha A 7 kg, lalu pindah ke B dengan stok 2 kg | Setelah berpindah, tidak ada angka dari A yang muncul, termasuk saat jawaban A terlambat. |
| Harga historis tersedia, prediksi tidak layak | Riwayat tetap tampak. Ada alasan mengapa garis prediksi tidak muncul. |
| Stok awal 7 kg, draf 10,5 kg disetujui, lalu diterima 8 kg | Setelah persetujuan stok tetap 7 kg. Sesudah penerimaan dikonfirmasi, stok 15 kg dan sisa kiriman 2,5 kg. |
| Tombol simpan diklik dua kali | FE tidak mengirim permintaan kedua selama permintaan pertama diproses. |
| API asli gagal | Pesan kesalahan tampil tanpa menyisipkan data simulasi. |

- [ ] Periksa perubahan sendiri dan pastikan kode rekan tim tetap utuh.
- [ ] Cek `npm run` di folder yang berisi `package.json`. Jalankan skrip yang tersedia untuk lint, pemeriksaan tipe, tes, dan build sesuai cakupan. Nama seperti `npm run lint` dan `npm run build` hanya berlaku jika sudah terdaftar.
- [ ] Uji alur utama dan satu kondisi gagal. Untuk perubahan UI, cek desktop, layar kecil, dan navigasi keyboard.
- [ ] Jelaskan hasil, cara mencoba, pemeriksaan yang belum dijalankan, serta data yang masih berupa contoh.

## 9. Mencoba panduan di OpenCode

Buka OpenCode di folder utama FE. Untuk memeriksa pemahaman sebelum mulai membuat kode, gunakan permintaan berikut.

> Baca aturan proyek dan peta folder. Tanpa mengubah file, jelaskan di mana kamu akan membuat halaman Harga, grafik prediksi, dan data contoh. Apa yang kamu tampilkan jika data prediksi tidak cukup? Bagaimana kamu mencegah stok usaha A muncul di usaha B?

Jawaban yang diharapkan menyebut `src/features/prices/`, `src/mocks/`, alasan prediksi tidak tersedia, dan pemisahan data berdasarkan usaha. Jika jawabannya berbeda, cek lokasi file panduan dan aturan lain yang juga dimuat di workspace.

### Referensi teknis

- [OpenCode · Instruksi proyek](https://opencode.ai/docs/instructions/)
- [TanStack Query · Kunci data](https://tanstack.com/query/latest/docs/framework/react/guides/query-keys)
- [Vite · Variabel lingkungan](https://vite.dev/guide/env-and-mode)
- [Supabase · Kunci publik dan rahasia](https://supabase.com/docs/guides/api/api-keys)
