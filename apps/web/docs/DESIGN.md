# Takita — Panduan desain frontend

**Versi 1.0 · 27 Desember 2026 · Untuk tim FE dan OpenCode**  
Lokasi tujuan `apps/web/docs/DESIGN.md` · Semua jalur di bawah relatif terhadap `apps/web/`, kecuali bila disebut lain.

Takita membantu pemilik UMKM kuliner mengambil keputusan belanja. Setelah membuka halaman, pemilik seharusnya dapat menjawab tiga pertanyaan dengan cepat. **Bahan apa yang kurang? Kapan sebaiknya beli? Berapa uang yang tersisa?** Taki adalah maskot dan agen yang membantu menjawabnya. Keputusan tetap di tangan pemilik.

> **Baca dulu saat mulai bekerja.** Gunakan bagian 1–5 untuk semua tugas. Buka bagian 6–12 sesuai fitur. Periksa bagian 13–15 sebelum menyerahkan hasil. Baca hanya bagian yang relevan pada kunjungan berikutnya. Panduan ini tidak memerintahkan pembuatan semua layar sekaligus.

| Jika tugasnya… | Baca |
| --- | --- |
| Menyiapkan tema, font, logo, atau komponen | [1. Aturan kerja](#1-aturan-kerja) · [2. Identitas](#2-identitas) · [3. Token](#3-token) · [4. Komponen](#4-komponen) |
| Menyusun halaman atau navigasi | [5. Tata letak](#5-tata-letak) · [6. Halaman publik](#6-halaman-publik) · [7. Beranda](#7-beranda) |
| Menampilkan data, stok, dan pesanan | [8. Harga bahan](#8-harga-bahan) · [9. Stok dapur](#9-stok-dapur) |
| Membuat pengalaman agen dan belanja | [10. Tanya Taki](#10-tanya-taki) · [11. Rencana dan penerimaan](#11-rencana-dan-penerimaan) |
| Menangani akses, laporan, dan kendala | [12. Riwayat dan pengaturan](#12-riwayat-dan-pengaturan) · [13. Kondisi antarmuka](#13-kondisi-antarmuka) |
| Memeriksa hasil | [14. Skenario uji](#14-skenario-uji) · [15. Penyerahan](#15-penyerahan) · [16. Indeks Figma](#16-indeks-figma) |

## 1. Aturan kerja

### 1.1 Acuan dan batas

| Penanda | Makna dan cara menggunakan |
| --- | --- |
| **Figma** | Acuan visual dari [Takita, Page 1](https://www.figma.com/design/EwYoBe29a4COL4GFhK9ML8/umkm?node-id=0-1). Gunakan dalam mode baca saja. Jangan mengedit, mengirim komentar, membuat branch, atau mengubah izin file. |
| **Sinkronisasi** | Fitur yang disepakati bersama setelah membandingkan spesifikasi FE dengan Figma. Pertahankan meski belum ada frame khusus. |
| **Aturan implementasi** | Keputusan agar desain konsisten di browser, termasuk ukuran layar kecil, kontras, fokus, dan keadaan gagal. Gunakan sebagai standar awal saat Figma belum merinci perilaku. |
| **Contoh** | Angka, nama, tempat dan tanggal latihan. Ambil nilai produksi dari data usaha aktif. Jangan menyalin angka ke komponen sebagai nilai bawaan. |

Acuan tersedia berupa struktur 43 frame dan hasil pembacaan visual yang tersimpan. Ukuran terperinci terutama berasal dari frame 01, 08, 11, 12, 14, 16, dan 17. Akses ulang saat penyusunan terkena batas Figma. Ukuran layar kecil dan tampilan fitur tambahan adalah keputusan implementasi. Bila tim memperbarui frame sesudah tanggal dokumen, periksa perbedaannya sebelum mengubah komponen bersama.

**Urutan keputusan untuk OpenCode**

1. Baca permintaan pengguna, aturan repo yang berlaku dan `AGENTS.md`. Batasi perubahan pada FE dan tugas yang diminta. Periksa `git status --short` dan perubahan yang sudah ada. Jangan menimpa pekerjaan orang lain.
2. Untuk visual Takita, ikuti dokumen ini dan frame yang relevan. Nama **Kolektif AI**, variasi Original/Premium, DM Sans dan warna hijau di starter adalah acuan lama. Ganti identitas yang terlihat pengguna ketika mengerjakan bagian terkait. Jangan otomatis mengganti nama repo, package, URL, key data, enum, atau kontrak API.
3. Untuk perilaku, baca `docs/USER-FLOW.md`, `docs/SPESIFIKASI-FITUR-FE.md`, dan hasil sinkronisasi di sini. Untuk struktur dan gaya kode, baca `docs/STRUKTUR-FE.md` dan `docs/CODING-CONVENTIONS.md`. Jangan menggandakan layar karena nama berbeda. “AI Agent Center” di dokumen lama ditampilkan sebagai **Tanya Taki**.
4. Kontrak BE menentukan izin, data, status proses, stok, prediksi dan hasil transaksi. Kalau data belum ada, tampilkan kondisi yang tepat atau gunakan mode simulasi yang jelas. Jangan mengarang endpoint, data produksi atau progres.
5. Jika ada benturan yang mengubah perilaku atau hak akses, jelaskan benturannya. Kerjakan bagian aman yang sudah jelas. Jangan mengubah instruksi repo, BE, skema database, model, konfigurasi rahasia atau Figma demi menghilangkan benturan.
6. Jangan commit, push, deploy, memasang dependensi baru, atau menghapus tes tanpa permintaan yang sesuai. Periksa setiap perubahan dengan diff.

**Cakupan rilis.** Web responsif, diutamakan untuk desktop. Banyak UMKM dengan data masing-masing. Peran peninjau informasi pasar terpisah. Target awal prediksi 5–8 komoditas dalam satu wilayah jika data layak. Karawang hanya contoh awal. Bahan lain tetap boleh dicatat.

**Dikeluarkan dari tahap ini.** Frame 36–43 tentang peta, pencarian toko termurah/terdekat, detail lokasi dan rute. Jangan tambahkan tab, menu nonaktif, API, izin lokasi, atau dependensi peta. Perbandingan penawaran pemasok yang dimasukkan pemilik tetap ada. Pembayaran, negosiasi dan pemesanan otomatis, kasir, serta pengelolaan jaringan cabang di luar cakupan.

### 1.2 Gunakan struktur FE yang tersedia

| Lokasi | Tanggung jawab |
| --- | --- |
| `src/styles/globals.css` | Font lokal, warna, tema Tailwind, fokus, dan gaya bersama. Satu sumber nilai. |
| `src/assets/takita/` | Logo, aset maskot, dekorasi, bahan dan font. Lihat bagian 2. |
| `src/components/ui/` | Button, input, dialog, tab dan komponen dasar. Periksa komponen shadcn/ui atau komponen lokal yang sudah ada sebelum membuat baru. |
| `src/components/shared/` | Komponen yang benar-benar dipakai lintas fitur, misalnya `BusinessSwitcher`, `Money`, `StatusBadge`, `EmptyState`, `TakiTip`. |
| `src/layouts/` | Kerangka publik, pendaftaran, pemilik dan peninjau. Navigasi tidak disalin ke tiap halaman. |
| `src/app/router.tsx`, `src/app/providers.tsx` | Alamat halaman, sesi, usaha aktif dan penyedia data. Pertahankan alamat yang sudah diuji sampai migrasi disepakati. |
| `src/features/<fitur>/` | Halaman dan komponen khusus fitur. Gunakan `pages/`, `components/`, `hooks/`, `api/`, `types.ts`, `schemas.ts` sesuai kebutuhan. |
| `src/lib/`, `src/mocks/` | Gunakan ulang format angka, HTTP, utilitas, dan skenario fiktif dari lapisan API fitur. |

**Stack FE.** React + Vite + TypeScript, React Router, Tailwind CSS 4, komponen shadcn/ui yang tersedia, Lucide React dan Recharts. React Hook Form + Zod untuk validasi. TanStack Query dan Fetch untuk data server. Supabase Auth dan FastAPI sesuai integrasi tim. Vitest dan React Testing Library untuk pengujian. Nama komponen dan variabel dalam bahasa Inggris, teks antarmuka dalam bahasa Indonesia.

Pada salinan setup awal, `src/main.tsx` mengimpor DM Sans, `globals.css` memiliki aturan `.shopping-demo`, dan `src/components/ui/button.tsx` memakai warna emerald. Cek salinan lokal dulu. Saat migrasi tema diizinkan, ganti sumber gaya yang terkait, pertahankan kalkulator dan tesnya. Jangan menambahkan tema kedua di atas aturan lama. Jangan menghapus paket hanya untuk mengubah font.

## 2. Identitas

### 2.1 Karakter Takita

- **Kenali usaha yang aktif.** Tampilkan nama usaha dan wilayah dekat navigasi. Di obrolan, ulangi nama usaha di area kirim agar pengguna tahu data mana yang dianalisis.
- **Dahulukan keputusan.** Tulis “Ayam kurang 2,5 kg untuk 3 hari” sebelum rincian hitungannya. Beri satu tindakan utama per area keputusan.
- **Sederhana untuk pekerjaan harian.** Bidang putih, latar biru sangat muda, teks biru tua, ruang kosong cukup. Pakai pink secukupnya untuk penekanan dan prediksi.
- **Taki punya fungsi.** Ia menyapa, memberi konteks, mengingatkan atau menunjukkan langkah berikutnya. Hindari maskot berulang di setiap kartu, efek kaca, neon, gradien pelangi, foto stok pada hero, dan hiasan yang menutup grafik.
- **Gaya bahasa.** Gunakan kalimat singkat dan kata kerja spesifik. “Simpan stok”, “Lihat perhitungan”, “Catat penerimaan”. Hindari “Submit”, “Execute agent”, pesan teknis mentah dan janji harga pasti. Sapaan “Bu Sari” hanya untuk akun contoh. Gunakan nama panggilan pilihan pemilik atau sapaan netral.

### 2.2 Logo dan aset lokal

Paket pendamping opsional `Takita-OpenCode.zip` memuat dokumen ini dan aset siap salin dengan jalur relatif terhadap `apps/web/`. Jika hanya memakai Markdown, cocokkan nama file berikut dengan aset resmi tim. Gunakan aset lokal yang setara bila sudah ada. Jalur di tabel relatif terhadap `src/assets/takita/`.

| Aset | Pemakaian |
| --- | --- |
| `brand/warung-dan-grafik.svg` | Lambang toko dengan grafik. Gunakan juga sebagai ikon ringkas. |
| `brand/titik-pink.svg` | Titik pink pada huruf i jika menyusun wordmark seperti frame 01. |
| `mascot/taki-hero.png` | Taki di depan ponsel. Khusus hero halaman awal. |
| `mascot/taki-sapa.png` | Taki menyapa di Tanya Taki, kartu bantuan, dan avatar jawaban. |
| `mascot/taki-daftar.png` | Taki membawa daftar. Pendamping langkah pendaftaran dan peninjauan. |
| `mascot/taki-belanja.png` | Taki dan keranjang, rasio 3:2. Gunakan di banner Beranda. |
| `decor/hero-awan.svg`, `decor/hero-aksen.svg`, `decor/hero-bayangan.svg` | Lapisan hero, garis asli di bawah “nebak”, dan bayangan maskot. |
| `decor/beranda-*`, `decor/daftar-*`, `decor/tanya-*` | Awan, bukit, kilau dan bayangan sesuai konteks. Sembunyikan dekorasi bila bertabrakan dengan isi. |
| `ingredients/` | Ikon bahan pada stok, harga, resep, dan daftar belanja. Bila tidak ada ikon yang sesuai, gunakan ikon paket netral + nama bahan. |
| `icons/` | Ikon antarmuka yang dipilih dari desain. Gunakan Lucide untuk fungsi baru yang belum memiliki aset. |
| `fonts/` | Poppins Bold, Nunito Regular/Bold dan Fredoka One Regular beserta lisensi. Pertahankan berkas lisensi. |

**Logo Figma.** Utamakan logo utuh resmi jika tersedia. Paket menyertakan elemen penyusun. Untuk versi lengkap, tempatkan lambang kira-kira 47 × 47 px, jarak 9 px, lalu wordmark huruf kecil **takita** dalam Fredoka One 39/51, jarak huruf −1,365 px. Kedua huruf t dan titik i pink, sisanya biru. Lebar gabungan sekitar 170 px. Jaga ruang kosong sekitar 12 px. Di ruang sempit gunakan lambang saja dengan nama aksesibel “Takita”. Jangan menulis nama produk “Takita AI” atau mengganti Taki dengan robot generik.

**Perlakuan aset.** Gunakan `object-fit: contain` untuk maskot. Pertahankan rasio, transparansi dan area wajah. Sediakan ukuran intrinsik untuk mencegah halaman meloncat. Gunakan `alt=""` pada dekorasi dan maskot yang mengulang teks di sampingnya. Gunakan `alt="Taki membawa daftar belanja"` bila gambar memberi informasi sendiri. Jangan memakai URL unduhan Figma sementara, screenshot frame sebagai halaman, emoji pengganti ikon, atau SVG grafik statis sebagai data aktual.

Ekspresi berpikir, khawatir dan terkejut terlihat di kanvas sumber. Gunakan hanya bila aset resmi ekspresi itu tersedia. Paket ini berisi empat ilustrasi utama. Jika kurang, gunakan teks status dan ikon netral. Jangan memodifikasi aset Figma.

## 3. Token

Token adalah nama bersama untuk nilai visual. Misalnya, tombol konfirmasi menggunakan `bg-action`. Ketika nilai warna berubah, semua pemakai mengikuti satu aturan.

### 3.1 Palet dan kontras

| Token Tailwind | Nilai | Peran |
| --- | --- | --- |
| `canvas` | `#F5F9FE` | Latar ruang pemilik |
| `surface` | `#FFFFFF` | Kartu, tabel, dialog, sidebar, header |
| `ink` | `#153B61` | Judul, angka, isi penting |
| `muted-ink` | `#516E89` | Deskripsi, sumber, metadata |
| `action` | `#3576B3` | Tombol utama, navigasi aktif, garis harga historis |
| `action-hover` | `#245F98` | Hover, fokus luar, teks kuat pada biru muda |
| `link` | `#296BAD` | Tautan teks dan label kecil di latar terang |
| `blue-soft` | `#E8F4FF` | Status cukup, sorotan pilihan, panel ringan |
| `stroke` | `#DDEAF6` | Pemisah dan garis kartu dekoratif |
| `accent` | `#F86A9D` | Identitas, detail logo, aksen grafik prediksi dan tombol pemasaran |
| `accent-soft` | `#FFECF3` | Latar saran Taki dan indikator perhatian |
| `accent-ink` | `#C02C62` | Teks perhatian, label prediksi dan tren naik |
| `on-accent` | `#0B2947` | Teks di atas pink terang untuk keterbacaan |
| `control` | `#6485A4` | Batas input atau kontrol yang perlu terlihat jelas |
| `success` / `success-soft` | `#006955` / `#E7F8F1` | Transaksi berhasil, terverifikasi |
| `warning` / `warning-soft` | `#945500` / `#FFF4DB` | Data lama, menunggu, perlu konfirmasi |
| `danger` / `danger-soft` | `#B42337` / `#FFF0F1` | Gagal, melewati batas, tindakan berisiko |

Dari `on-accent` ke bawah adalah tambahan implementasi. Gunakan hijau hanya untuk status berhasil. Untuk “Stok cukup” gunakan biru lembut sesuai desain. Angka naik atau turun selalu disertai tanda, teks arah, dan periode pembanding. Pink pada prediksi tidak otomatis berarti terjadi masalah.

**Keputusan keterbacaan.** Target kontras 4,5 banding 1 untuk teks biasa, 3 banding 1 untuk teks besar dan batas penting. Putih di atas `#3576B3` sekitar 4,78 banding 1. Putih di atas `#F86A9D` hanya sekitar 2,79 banding 1. Pada tombol pink Figma, pertahankan latar pink dan gunakan `on-accent` sekitar 5,30 banding 1. Bila teks harus putih, gunakan latar `accent-ink`. Untuk angka kecil dan garis tipis prediksi pada latar putih, gunakan `accent-ink` dan garis putus-putus. Pertahankan `accent` untuk bidang dekoratif. Cek kontras lagi jika ada transparansi atau gradien.

### 3.2 Contoh tema siap diadaptasi

Gabungkan blok ini di `src/styles/globals.css` setelah memeriksa isi aktual. Pertahankan satu `@import 'tailwindcss'`. Jalur font mengacu ke paket pendamping. Jangan menempelkan blok ini di setiap fitur. Jika komponen lama sudah punya token ekuivalen, arahkan ke satu nilai yang sama.

```css
@import 'tailwindcss';

@font-face {
  font-family: 'Nunito';
  src: url('../assets/takita/fonts/nunito-regular.ttf') format('truetype');
  font-weight: 400;
  font-display: swap;
}
@font-face {
  font-family: 'Nunito';
  src: url('../assets/takita/fonts/nunito-bold.ttf') format('truetype');
  font-weight: 700;
  font-display: swap;
}
@font-face {
  font-family: 'Poppins';
  src: url('../assets/takita/fonts/poppins-bold.ttf') format('truetype');
  font-weight: 700;
  font-display: swap;
}
@font-face {
  font-family: 'Fredoka One';
  src: url('../assets/takita/fonts/fredoka-one.woff2') format('woff2');
  font-weight: 400;
  font-display: swap;
}

@theme {
  --font-sans: 'Nunito', system-ui, sans-serif;
  --font-heading: 'Poppins', 'Nunito', system-ui, sans-serif;
  --font-brand: 'Fredoka One', 'Nunito', system-ui, sans-serif;
  --color-canvas: #f5f9fe;
  --color-surface: #ffffff;
  --color-ink: #153b61;
  --color-muted-ink: #516e89;
  --color-action: #3576b3;
  --color-action-hover: #245f98;
  --color-link: #296bad;
  --color-blue-soft: #e8f4ff;
  --color-stroke: #ddeaf6;
  --color-accent: #f86a9d;
  --color-accent-soft: #ffecf3;
  --color-accent-ink: #c02c62;
  --color-on-accent: #0b2947;
  --color-control: #6485a4;
  --color-success: #006955;
  --color-success-soft: #e7f8f1;
  --color-warning: #945500;
  --color-warning-soft: #fff4db;
  --color-danger: #b42337;
  --color-danger-soft: #fff0f1;
  --radius-control: 0.875rem;
  --radius-tile: 1.125rem;
  --radius-panel: 1.375rem;
  --radius-banner: 1.625rem;
  --shadow-panel: 0 3px 6px rgb(36 95 152 / 4%);
  --shadow-popover: 0 12px 32px rgb(21 59 97 / 14%);
}

@layer base {
  body {
    font-family: var(--font-sans);
    font-size: 1rem;
    line-height: 1.5;
    color: var(--color-ink);
    background: var(--color-canvas);
  }
  :where(h1, h2, h3) {
    font-family: var(--font-heading);
    font-weight: 700;
    letter-spacing: -0.036em;
    line-height: 1.4;
  }
  :where(button, input, select, textarea) { font: inherit; }
  :focus-visible {
    outline: 3px solid var(--color-action-hover);
    outline-offset: 3px;
    box-shadow: 0 0 0 3px var(--color-surface);
  }
}
```

Contoh kelas untuk komponen yang ada. Pertahankan `type`, `disabled`, `aria-*`, penerusan atribut, `className` dan `cn()`. Pindahkan kelas dasar ke satu komponen.

```tsx
<Button
  type="button"
  className="min-h-12 rounded-control bg-action px-5 py-3 font-bold text-white hover:bg-action-hover"
  onClick={onReview}
>
  Tinjau rencana belanja
</Button>
```

### 3.3 Tipografi

Angka ditulis sebagai ukuran/tinggi baris dalam px pada skala dasar 16 px. Implementasikan dalam rem. Gunakan 400 dan 700 sesuai font yang ada. Hindari ketebalan buatan.

| Fungsi | Font | Desktop | Layar kecil |
| --- | --- | --- | --- |
| Hero baris pertama | Poppins 700 | 59/87 | 32/42 |
| Hero baris kedua | Poppins 700 | 54/80 | 29/39 |
| Judul langkah pendaftaran | Poppins 700 | 35/49 | 26/36 |
| Judul awal Tanya Taki | Poppins 700 | 34/48 | 26/36 |
| Sapaan Beranda | Poppins 700 | 31/44 | 23/32 |
| Judul halaman | Poppins 700 | 28/39 | 23/32 |
| Judul header atau nilai kartu | Poppins 700 | 24/34 | 19/27 |
| Judul panel | Poppins 700 | 20/28 | 18/26 |
| Angka total keputusan | Poppins 700 | 28–33/40–46 | 22–26/32–36 |
| Deskripsi hero | Nunito 400 | 23/35 | 16/24 |
| Isi dan masukan | Nunito 400 | 16/24 | 16/24 |
| Tombol dan navigasi | Nunito 700 | 16/24 | 15–16/22–24 |
| Label, satuan, sumber | Nunito 400 atau 700 | 14/20 | 14/20 |
| Label sumbu dan metadata tambahan | Nunito 400 | 12–13/18 | 12–13/18 |

- Hero memakai jarak huruf sekitar −0,052 em. Judul lain −0,036 em. Isi normal. Jangan pakai Fredoka One untuk isi, nilai atau tombol.
- Gunakan `tabular-nums` untuk kolom keuangan. Rata kanan angka, rata kiri nama. Simpan angka dan satuannya berdekatan. Jika ruang kurang, pindahkan pasangan nilai ke baris berikutnya.
- Gunakan satu `h1` per halaman, lalu `h2` untuk kelompok dan `h3` untuk rincian. Ukuran visual boleh berbeda dari tingkat heading.

### 3.4 Jarak, bentuk dan gerak

| Keperluan | Aturan |
| --- | --- |
| Skala jarak | 4, 8, 12, 16, 20, 24, 28, 32, 40, 48, 64 px. Ikuti pengecualian terukur per frame. |
| Label ke isian / ikon ke teks | 6–8 px / 8–12 px |
| Isi kartu | 20–24 px desktop, 14–16 px ponsel. Antarbaris terkait 8–12 px. |
| Antarbidang | 16–20 px untuk panel sejajar, 24–32 px untuk bagian berbeda. |
| Sudut | Input kecil 9–12 px, tombol aplikasi 14 px, kartu ringkas 18 px, panel 22 px, banner 26 px. Pil khusus badge, tab terpilih, dan tombol pemasaran. |
| Kedalaman | Garis tipis 1 px + `shadow-panel`. Bayangan lebih kuat hanya untuk dialog dan menu mengambang. Maksimal satu lapis kartu di dalam panel. |
| Gerak | Warna 120–160 ms. Drawer 180–220 ms. Hindari maskot terus bergerak. Hormati `prefers-reduced-motion` dan pastikan informasi tersedia tanpa animasi. |

## 4. Komponen

### 4.1 Tombol dan tindakan

| Jenis | Contoh | Visual dan perilaku |
| --- | --- | --- |
| Utama | Simpan stok, Setujui rencana | `action` + putih, hover `action-hover`, tinggi minimum 48 px, padding horizontal 20–24 px. Satu tindakan dominan per kelompok. |
| Sekunder | Kembali, Revisi | Putih, teks ink, garis control, hover blue-soft. Tinggi sama dengan tombol utama di sebelahnya. |
| Ringan | Lihat semua, Lihat alasan | Teks link, garis bawah saat hover atau fokus. Untuk navigasi gunakan tautan, untuk aksi gunakan button. |
| Pemasaran | Coba Takita, Masuk | Pil pink. Ikuti keputusan kontras bagian 3. Tombol Masuk pada navbar berbeda dari tombol simpan di aplikasi. |
| Berisiko | Hapus bahan, Tolak draf | Teks danger untuk membuka konfirmasi. Jelaskan akibat. Tombol akhir “Ya, tolak draf” berwarna danger dengan teks putih. |
| Ikon | Lonceng, Kurangi porsi | Ikon 18–24 px dengan area tekan minimal 44 × 44 px. Beri nama spesifik seperti “Kurangi porsi ayam geprek”. |

- Saat proses sedang berjalan, cegah pengiriman kedua, jaga lebar tombol, ganti teks sesuai tindakan seperti “Menyimpan…” dan tandai area sibuk. Tampilkan alasan dekat tombol yang tidak aktif.
- Tombol sekunder dalam formulir menggunakan `type="button"`. Hanya pengiriman yang menggunakan `type="submit"`. Kartu interaktif punya satu tujuan, hindari menaruh tombol di dalam tombol.
- Ikon Lucide memakai ketebalan konsisten sekitar 1,75–2. Jangan menggabungkan beberapa gaya ikon dalam satu baris. Ikon dekoratif tidak perlu dibaca pembaca layar.

### 4.2 Formulir, angka dan daftar

- Letakkan label permanen di atas isian. Gunakan contoh untuk placeholder. Tampilkan satuan pada label atau akhiran yang dibaca pembaca layar. Tinggi biasa 48 px. Isian tabel frame 08 berukuran 68 × 34 px, perluas area sentuh atau tinggi menjadi minimal 44 px pada perangkat sentuh.
- Gunakan React Hook Form + Zod sesuai pola repo. Tampilkan pesan setelah pengguna selesai mengisi atau mengirim. Pertahankan nilai saat gagal. Fokus ke isian pertama yang salah. Hubungkan pesan melalui `aria-describedby` dan `aria-invalid`.
- Input jumlah menerima koma desimal Indonesia dan titik desimal bila tidak ambigu. Masukan rupiah memakai angka bulat, pemisah ribuan saat selesai mengisi. Jangan menebak makna “1.500” pada kolom takaran. Jelaskan satuan dan format sebelum menyimpan.
- Contoh format keluaran `Rp38.500/kg`, `2,5 kg`, `500 g`, `1,2 L`, `3 butir`, `+1,82%`, `25 Des 2026 · 09.42 WIB`. Gunakan `Intl` dan utilitas repo. Waktu mengikuti zona usaha. Data belum ada memakai “Belum tersedia”. Nilai nol yang sah tetap “0”.
- Stok, cadangan dan pengeluaran tidak negatif. Dukung konversi g ↔ kg dan ml ↔ L. Jangan mengubah liter ke kg atau nasi matang ke beras mentah tanpa faktor yang sah. Satuan butir untuk pembelian memakai bilangan bulat. Hitung dalam satuan dasar. Samakan pembulatan dengan BE.
- Tabel memiliki caption atau nama aksesibel, header kolom, judul satuan, dan tindakan spesifik per baris. Baris desktop sekitar 48–64 px. Pertahankan judul dan total saat tabel panjang. Di HP gunakan kartu berlabel untuk tugas input atau tabel yang dapat digulir lokal dengan petunjuk. Jangan membuat seluruh halaman bergeser ke samping.
- Gunakan tab untuk tampilan setara dalam satu konteks. Gunakan dialog untuk keputusan singkat. Gunakan halaman tersendiri bila perlu membandingkan banyak bahan. Jangan menumpuk dialog. Saat dialog ditutup, kembalikan fokus ke pemicu. Sediakan Batal, dukung Escape dan konfirmasi bila isian belum disimpan.

### 4.3 Pola khusus Takita

| Komponen | Isi yang konsisten |
| --- | --- |
| `BusinessSwitcher` | Ikon warung, nama, kota, indikator pilihan jika tersedia. Satu usaha cukup sebagai identitas. |
| `MetricCard` | Ikon di bidang lembut, label, angka, keterangan periode. Arahkan ke rincian yang sama dengan konteks kartu. |
| `TakiTip` | Penanda “Saran Taki”, satu tindakan dan alasan singkat. Gunakan strip pink untuk satu kalimat, panel biru untuk penjelasan. |
| `StatusBadge` | Ikon dan teks, misalnya “Cukup”, “Menipis”, “Perlu dicek”, “Diterima sebagian”. Jangan membedakan hanya lewat warna. |
| `CostSummary` | Anggaran, terpakai, tersedia, biaya bahan, ongkir, total dan sisa/kekurangan. Pakai urutan yang sama di Taki, Rencana, dan Penerimaan. |
| `EmptyState` | Judul sederhana, alasan, satu tindakan relevan. Contoh “Belum ada stok” dan “Tambah bahan pertama”. |

Nama di atas adalah rekomendasi komponen. Gunakan komponen ekuivalen bila sudah ada.

## 5. Tata letak

### 5.1 Kerangka pemilik · L00

**Figma · desktop 1280 × 832.** Ukuran di bawah adalah patokan perbandingan pada skala 100%. Gunakan Grid dan Flex. Hindari memposisikan konten dengan koordinat absolut. Tinggi panel dapat bertambah mengikuti data, ukuran font, dan pesan kesalahan.

| Bagian | Patokan 1280 px | Perilaku |
| --- | --- | --- |
| Sidebar putih | Lebar 232 px sepanjang tinggi layar. Pemisah kanan 1 px. | Logo di atas. Identitas usaha sekitar 206 × 72 px pada x 13, y 87. Area menu dapat digulir, akses pengaturan tetap terlihat. |
| Item menu | Tinggi sekitar 46 px, inset 12–14 px | Pilihan aktif biru dengan ikon dan teks putih. Hover item lain biru muda. Tandai dengan `aria-current="page"`. |
| Header putih | Mulai x 232, tinggi minimum 74 px | Judul halaman di kiri. Tanggal lokal, lonceng dengan jumlah belum dibaca, dan profil di kanan. Tanggal boleh diringkas. |
| Isi | Mulai x 260, y 96. Lebar 992 px, tepi kiri dan kanan 28 px. | Latar canvas. Batasi area isi sekitar 1240 px dan pusatkan di ruang tersisa pada monitor lebar. Pertahankan perbandingan kolom. |

**Urutan dan penempatan.** Pertahankan navigasi pendek. Nama dalam kolom kiri adalah label yang terlihat. Kode L mengacu pada `SPESIFIKASI-FITUR-FE.md`. Jangan membuat tautan samping untuk setiap kode.

| Akses | Isi |
| --- | --- |
| Beranda | L06 · ringkasan, hal yang perlu diperiksa |
| Harga bahan | L07–08 · harga, prediksi dan faktor risiko |
| Stok dapur | L09–14 · bahan, menu dan resep, pemakaian, riwayat stok, pesanan pelanggan, penawaran pemasok |
| Rencana belanja | L15, L20, L22 · rencana manual, draf, keputusan dan penerimaan |
| Riwayat | L23 · transaksi dan laporan belanja |
| Tanya Taki | L16–21 · obrolan, rekomendasi, aktivitas, tautan ke draf yang sama |
| Pengaturan di bagian bawah, profil dan lonceng di header | L24–25 · usaha, akun, anggaran, pengingat, notifikasi |
| Ruang peninjau terpisah | L26 · antrean informasi pasar sesuai izin |

Tanya Taki tetap mudah dikenali dengan avatar kecil dan aksen pink saat tidak aktif. Saat aktif gunakan pola pilihan biru yang sama. Pada halaman Taki sediakan riwayat percakapan di ruang yang tersedia. Teks panjang boleh terpotong pada navigasi bila nama lengkap tersedia saat fokus dan pada rincian.

### 5.2 Web responsif · aturan implementasi

| Lebar viewport | Navigasi dan isi |
| --- | --- |
| ≥1200 px | Kerangka penuh. Tiga kartu statistik dan dua panel utama sejajar. |
| 1024–1199 px | Sidebar sekitar 200 px, tepi 20 px. Susun panel vertikal jika grafik kurang dari 440 px atau ringkasan kurang dari 300 px. |
| 768–1023 px | Menu dalam drawer dari header. Tepi 20–24 px. Dua kolom jika muat. Langkah daftar menjadi indikator ringkas di atas formulir. |
| <768 px | Satu kolom, tepi 16 px, jarak 12–16 px. Navigasi bawah untuk pemilik. Halaman publik dan formulir awal tanpa navigasi bawah. |

- Pada web ponsel, urutan bawah **Beranda · Harga · Tanya Taki · Stok · Rencana**. Tempatkan Taki di tengah dengan lingkaran pink lembut dan avatar. Saat dipilih, beri indikator biru serta label tebal. Jangan tandai dua tujuan sekaligus. Riwayat dan Pengaturan ada di menu header.
- Tinggi dasar bar bawah sekitar 68 px ditambah `env(safe-area-inset-bottom)`. Berikan ruang setara di akhir isi. Pastikan tombol simpan, balasan terakhir, dan pesan validasi tidak tertutup. Gunakan `100dvh` dengan fallback. Saat papan ketik terbuka prioritaskan kotak tulis yang terlihat.
- Pada 360 px, judul dan angka boleh membungkus. Sembunyikan dekorasi dahulu. Jangan mengecilkan seluruh desktop, memerlukan orientasi mendatar atau membuat bingkai perangkat.
- Kembali dari detail mengembalikan tab, filter dan posisi gulir usaha yang sama. Saat berpindah halaman, perbarui judul dokumen dan arahkan fokus ke judul utama. Jika ada perubahan yang belum disimpan, tawarkan tetap di halaman atau tinggalkan.

## 6. Halaman publik

### 6.1 Halaman awal dan Cara kerja · L01 · frame 01, 05

**Figma · 1280 × 808.** Latar `linear-gradient(114.1deg, #FCFDFF 0%, #EDF8FF 45.872%, #85C3FE 91.743%)`. Navbar putih berbentuk pil, sekitar 1140 × 86 px dengan tepi 70 px. Lambang dan wordmark di kiri, Beranda, Cara kerja dan Daftar di tengah, Masuk di kanan.

1. Kolom kiri menampilkan label “Asisten AI untuk UMKM kuliner”, lalu satu H1. Baris pertama “Belanja warung,” berwarna ink. Baris kedua “nggak perlu nebak lagi.” berwarna biru. Letakkan garis pink di bawah kata “nebak” mengikuti lebar kata, di belakang teks.
2. Deskripsi “Taki bantu kamu cek stok, pantau harga, dan hitung kebutuhan bahan sesuai jumlah porsi yang kamu jual.” Tombol **Coba Takita** membuka Buat akun. **Lihat cara kerja** membuka 05. Tautan Masuk membuka 03.
3. Kolom kanan berisi Taki dengan ponsel dalam bidang 505 × 505 px sekitar x 710, y 139. Bayangan di belakangnya. Awan bawah sekitar 1280 × 290 px. Dekorasi tidak menerima klik. Jika font membungkus, tambah tinggi area sebelum mengecilkan teks.
4. Cara kerja menunjukkan perjalanan pengguna dari mengisi data sampai mencatat belanja. Tutup dengan akses pendaftaran dan masuk. Di ponsel urutkan logo dan Masuk, judul, isi, tombol, maskot. Sisakan akses ke Cara kerja.

### 6.2 Akun · L02–04 · frame 02–04, 35

Gunakan panel merek dan formulir putih pada desktop. Pada ponsel, dahulukan formulir dan perkecil bidang merek. Jaga lebar isian sekitar 400–460 px di desktop. Pertahankan label bahasa Indonesia meski penyedia autentikasi mengirim pesan bahasa Inggris.

| Layar | Aksi dan kondisi setelahnya |
| --- | --- |
| Buat akun | Nama, email, kata sandi dan konfirmasi sesuai kontrak. Tampilkan syarat sebelum kirim. Buka verifikasi bila diperlukan atau lanjutkan ke profil usaha setelah sesi sah. |
| Masuk | Email dan kata sandi, kontrol tampil/sembunyikan, Lupa kata sandi, tautan Daftar. Izinkan paste dan pengelola sandi. Tampilkan Google hanya bila terhubung. |
| Lupa kata sandi → Cek email | Beri respons netral, akses kirim ulang sesuai batas server dan kembali ke Masuk. Sesuaikan isi email verifikasi dengan tujuan asli. |
| Buat sandi baru | Saat tautan valid tampilkan dua isian dan konfirmasi berhasil. Jika kedaluwarsa beri tombol Minta tautan baru. Jangan tampilkan token. |

Setelah masuk, gunakan peran dan keanggotaan dari server. Nol usaha membawa pemilik ke profil. Satu usaha terpilih langsung. Beberapa usaha menampilkan pilihan yang diizinkan. Peninjau masuk ke antreannya. Jangan tawarkan pilihan peran istimewa saat mendaftar.

### 6.3 Mulai menggunakan Takita · L05 · frame 06–10

Frame 08 memakai bidang 1180 × 784 px. Panel kiri sekitar 426 px berisi lima langkah dengan status selesai, aktif, dan berikutnya. Taki sekitar 288 px di bawah. Panel kanan memuat “Langkah 3 dari 5”, judul, bantuan, formulir dan tindakan Kembali serta Lanjut. Pertahankan nilai saat kembali.

| Langkah | Yang terlihat dan dilakukan |
| --- | --- |
| 1 · Profil usaha | Isi nama, jenis, kota/kabupaten. Minta wilayah pasar dan zona waktu bila diperlukan. Satu kontrol per data. Beri tahu jika harga belum mencakup wilayah ini. |
| 2 · Menu jualan | Pilih satu menu andalan dari kartu bergambar atau Tambah menu sendiri. Tanda centang dan garis tegas menunjukkan pilihan. Tombol Cek bahan. |
| 3 · Kebutuhan bahan | Taki menyarankan bahan berdasarkan menu. Setiap baris memiliki centang, nama, takaran per porsi, satuan, total dan akses ubah/hapus. Ubah jumlah porsi dengan −, + atau ketik. Sediakan Tambah bahan manual meskipun saran gagal. |
| 4 · Stok awal | Bawa bahan terpilih dan tambahan manual. Tampilkan stok saat ini dan pemakaian per hari. Satukan bahan identik dengan satuan sepadan. Bedakan kosong dari nol. Izinkan menambah bahan lain. |
| 5 · Anggaran | Masukkan batas per minggu dan tampilkan awal minggu, misalnya Senin. Jelaskan bahwa batas dapat diubah di Pengaturan. Selesaikan untuk membuka Beranda. |

**Sinkronisasi.** Centang menentukan bahan yang dipakai. Melepas centang menyimpan isian sementara saat mengedit. Konfirmasi bila mengganti menu akan menghapus perubahan. Sarankan takaran yang dapat diubah. Jangan memasukkan bahan yang tidak dicentang, menambah stok dari takaran resep, atau mengisi angka acak saat rekomendasi belum ada.

**Contoh uji.** Baris desktop sekitar 46 px. Pada 20 porsi, 200 g nasi matang per porsi menjadi 4 kg, 1 telur menjadi 20 butir, dan 15 ml kecap menjadi 300 ml. Ubah ke 10 porsi dan cek total ikut berubah. Labeli total untuk jumlah porsi itu. Pemakaian harian perlu dikonfirmasi sendiri.

**Jalur singkat.** Setelah profil minimum tersimpan, izinkan “Lengkapi nanti” untuk langkah opsional. Beranda usaha baru menampilkan **Lihat harga lokal** dan **Tambah bahan pertama**. Jangan paksa anggaran untuk melihat harga. Tampilkan cara melanjutkan persiapan. Mengubah takaran dari Menu dan resep melalui frame 34 mengembalikan pengguna ke resep.


## 7. Beranda

**Figma · 11 · L06.** Urutan atas ke bawah mengikuti pertanyaan pemilik saat membuka warung.

| Area | Bentuk dan isi | Tindakan |
| --- | --- | --- |
| Sapaan | 992 × 172 px, `linear-gradient(127deg, #E7F5FF, #D3ECFF 48%, #A9D8FF 96%)`. Sapaan sesuai waktu lokal, satu kalimat keadaan stok, Taki dan keranjang 261 × 174 px di kanan. | Lihat rencana belanja membuka rencana aktif atau formulir untuk periode tersebut. Jika data kurang, tawarkan langkah melengkapi. |
| Tiga kartu | Masing-masing sekitar 320 × 98 px, jarak 16 px. Anggaran minggu ini dan dana tersedia, estimasi belanja dan jumlah hari, stok menipis dan jumlah bahan. | Buka anggaran, rincian rencana, atau stok dengan filter menipis. |
| Tren harga | Panel kiri sekitar 602 × 406 px. Pilihan bahan, harga per satuan, perubahan, pasar, tanggal, grafik dan legenda. | Buka Harga bahan dengan bahan dan pasar yang sama. |
| Stok dapur | Panel kanan sekitar 372 × 406 px, jarak 18 px. Utamakan bahan habis dan menipis. Tampilkan sisa, satuan dan status. | Lihat semua atau Perbarui stok. |

**Sinkronisasi.** Saat ada draf perlu keputusan, pesanan mendekati waktu produksi, risiko baru atau kiriman terlambat, tampilkan “Perlu perhatianmu” setelah kartu. Tampilkan dua kejadian paling mendesak dan tautan sisanya. Hindari mengulang pesan banner. Bila aman, hilangkan panel ini. Jangan tampilkan Rp0 untuk anggaran yang belum diatur. Jika data harga gagal, stok tetap bisa diperbarui.

## 8. Harga bahan

**Figma · 12 · L07–08.** Judul “Harga pasar hari ini”, identitas pasar, satuan, tanggal pembaruan dan akses Tanya Taki. Pertahankan tren di kiri dan daftar harga di kanan. Baris daftar memuat ikon, nama, satuan, harga, perubahan dari kemarin. Pilihan baris memperbarui grafik dan saran. Tunjukkan pilihan aktif dengan latar dan penanda.

**Sinkronisasi.** Gunakan tiga tampilan dalam konteks yang sama. Pertahankan bahan, wilayah, pasar dan satuan saat berganti tampilan.

1. **Ringkasan** memisahkan harga hari ini, pembanding terakhir, sumber dan waktu. Jika pembanding bukan kemarin, sebut tanggal sebenarnya. Jika penyebut nol hilangkan persentase. Harga manual pemilik diberi label tersendiri.
2. **Prediksi 7 hari** memperlihatkan tujuh tanggal setelah titik acuan, beserta perkiraan dan rentang bawah–atas bila diberikan layanan. Tampilkan kapan prediksi dibuat, batas data historis, sumber dan versi model bila tersedia. Sediakan tabel tanggal agar pemilik bisa membaca tanpa mengarahkan kursor.
3. **Faktor risiko** memuat kejadian, bahan dan wilayah terdampak, periode berlaku, sumber yang bisa dibuka dan ringkasan kemungkinan dampak. Hanya gunakan kalender musiman, cuaca, gangguan distribusi, berita dan kebijakan yang memenuhi aturan validasi. Jangan menyebut hubungan sebab-akibat yang belum didukung data.

### Aturan grafik Recharts

- Gunakan wadah responsif dengan tinggi jelas, sekitar 220–260 px desktop dan 180–220 px ponsel. Garis riwayat biru utuh 2–3 px. Garis prediksi pink tua putus-putus 6/4. Beri label “Hari ini” sesuai tanggal lokal. Jangan memindah tanggal data lama ke hari ini.
- Pita rentang hanya jika ada batas terverifikasi. Sumbu Y menulis rupiah per satuan di judul grafik. Beri jarak label agar tanggal dan nilai tidak tumpang tindih. Sertakan bulan saat periode melintasi bulan. Jangan menyambung data kosong seakan-akan terjadi transaksi.
- Tooltip menampilkan tanggal lengkap, jenis nilai, harga, satuan dan rentang. Sediakan ringkasan teks, tombol Lihat tabel dan navigasi keyboard. Uji sentuhan tanpa hover.
- Saat mengganti bahan, jangan biarkan respons lama menimpa pilihan baru. Jika seri terlalu pendek, tulis “Riwayat harga belum cukup untuk membuat prediksi 7 hari.” Tawarkan riwayat, harga terakhir yang sah, atau hitung kebutuhan dari stok. Jangan isi prediksi kosong dengan harga hari ini.
- Saran beli dalam kg hanya muncul bila data kebutuhan mencukupi. Contoh “Ayam kurang 2,5 kg untuk 3 hari. Harga besok diperkirakan naik.” Sertakan akses ke hitungan, bukan jaminan harga.

## 9. Stok dapur

**Figma · 13, 22, 27, 29, 32, 34 · L09–14.** Buka tab Bahan dahulu. Ringkasan persediaan, tombol Tambah bahan, tabel dan satu Saran Taki. Kelompokkan pekerjaan lanjutan dalam Menu dan resep, Riwayat stok, Pesanan serta Pemasok. Letakkan Catat pemakaian dan Catat kerusakan pada bahan terkait.

| Tujuan | Data yang tampil atau diminta | Hasil dan perlindungan |
| --- | --- | --- |
| Bahan | Nama, stok saat ini, per hari, cukup untuk, status, Ubah. Filter nama dan status. | Sisa hari kira-kira stok dibagi pemakaian harian. Jika pemakaian nol atau kosong, tulis “Belum bisa dihitung”. Saat stok nol, status Habis. |
| Tambah atau ubah | Nama, satuan, stok awal atau hasil cek fisik, konsumsi harian, batas minimum, cadangan, kapasitas, daya simpan sesuai data yang tersedia. | Tampilkan nilai lama dan baru, alasan koreksi dan waktu. Cegah duplikasi nama serta satuan yang setara. Jangan menganggap koreksi sebagai belanja. |
| Menu dan resep | Pilih menu, porsi acuan, bahan tercentang, takaran dan total. Pakai ulang tabel 08. | Simpan resep, tandai draf terdampak untuk dihitung ulang. Mengubah resep tidak mengurangi stok. |
| Pemakaian atau kerusakan | Jenis, bahan, jumlah, satuan, waktu dan alasan bila rusak. Pratinjau saldo sesudahnya. | Cegah saldo negatif. Setelah tersimpan, perbarui stok, riwayat dan ringkasan terkait. |
| Riwayat stok | Filter bahan, jenis dan tanggal. Baris mencatat waktu, perubahan bertanda, sebelum, sesudah, pelaku dan asal. | Buka transaksi, koreksi atau pemakaian terkait. Bedakan riwayat jumlah dari laporan pengeluaran. |
| Pesanan pelanggan | Menu atau resep, porsi, waktu produksi, tanggal pemenuhan, status, apakah sudah masuk kebutuhan rutin. | Tandai tambahan yang belum dihitung. Pesanan batal atau ID yang sama tidak menambah kebutuhan lagi. |
| Pemasok | Penawaran manual per bahan, jumlah, harga per satuan, minimum beli, ongkir per kiriman, masa berlaku dan perkiraan tiba. | Bandingkan harga setara beserta ongkir dan waktu tiba. Tandai bila tidak lagi berlaku atau terlambat untuk produksi. |

**Arti angka.** Batas minimum memicu peringatan. Cadangan adalah jumlah yang ingin tersisa setelah kebutuhan terpenuhi. Jangan menghitung batas minimum lagi sebagai cadangan. Status Menipis perlu alasan seperti “Cukup 1,3 hari dari target 3 hari”. Gunakan aturan status yang sama di Beranda, stok dan Taki. Tampilkan batas fisik dan masa simpan yang membuat suatu rencana tidak layak.

## 10. Tanya Taki

### 10.1 Obrolan · Figma 16–19

Latar `linear-gradient(180deg, #DDEFFF, #F1F8FF 50%, #F5F9FE)`. Judul Tanya Taki dengan label Asisten AI. Di sidebar tampilkan Obrolan terakhir sesuai usaha aktif dan akses Obrolan baru. Pertahankan navigasi utama. Pada layar sempit pindahkan riwayat obrolan ke drawer.

- **Awal.** Pusatkan isi selebar maksimal 844 px. Taki menyapa dengan lebar sekitar 206 px, judul “Mau tanya apa, Bu Sari?” dan tiga kartu pertanyaan 272 × 154 px berjarak 14 px. Topik Stok dapur, Harga bahan dan Anggaran. Di ponsel, ringkas gambar dan susun tiga saran sebagai baris.
- **Kotak tulis.** Sekitar 844 × 97 px, putih, radius 23 px. Placeholder “Tulis pertanyaanmu di sini…” lalu “Tanya lagi ke Taki…”. Nama usaha aktif dan penanda Data simulasi bila relevan. Memilih saran mengisi pertanyaan yang dapat disunting. Kirim dengan tombol panah atau Enter, baris baru dengan Shift+Enter. Hormati proses komposisi teks. Jangan kirim pesan kosong.
- **Percakapan.** Pertanyaan pemilik dalam balon biru di kanan. Jawaban Taki di kiri dengan avatar, waktu dan panel putih maksimal 700 px. Pertahankan gulir jika pengguna sedang membaca jawaban lama. Tawarkan Lompat ke balasan terbaru. Pada HP gunakan lebar penuh untuk tabel hasil.
- **Konteks.** Pertanyaan “Kalau untuk 5 hari?” memakai bahan dari percakapan aktif dan menyatakan asumsi di jawaban. Jika konteks ambigu, tanyakan pilihannya. Tampilkan data secara aman. Hanya tampilkan tombol tindakan yang dikenali aplikasi dan diizinkan untuk pemilik.

| Contoh | Hasil yang terlihat | Tindakan |
| --- | --- | --- |
| 17 · “Bahan apa yang perlu dibeli untuk 3 hari ke depan?” | Jawaban singkat lalu tabel bahan, stok, kekurangan, biaya dan total. | Tinjau rencana belanja · Cek sisa anggaran |
| 18 · “Harga ayam hari ini naik atau turun?” | Harga, pasar, tanggal, grafik dan perbandingan. Turun Rp400/kg berarti selisih Rp1.000 untuk 2,5 kg dibanding kemarin. | Lihat tren harga · Cek stok dapur |
| 19 · “Apakah anggaran cukup?” | Sebut periode dan bedakan nominal yang ditanyakan dari dana usaha yang tersedia. Tampilkan estimasi dan sisa. | Tinjau rencana belanja · Lihat rincian bahan |

### 10.2 Agen yang bisa ditindaklanjuti · sinkronisasi L16–21

Tambahkan akses **Obrolan**, **Rekomendasi Taki** dan **Aktivitas** sebagai tab lokal di bawah header. Obrolan tetap tampilan awal. Jangan menempatkan seluruh riwayat pekerjaan di tengah percakapan. Pemilik bisa langsung memulai dari kartu stok menipis atau pesanan baru tanpa mengetik.

| Tahap | Isi yang dilihat pemilik | Perilaku |
| --- | --- | --- |
| 1 · Mulai | “Siapkan belanja 3 hari” atau “Hitung kebutuhan pesanan”. Pilih periode, pesanan, dana tersedia dan batas tambahan. | Bawa ID usaha dan objek asal. Baca ulang data yang relevan. Pertanyaan informasi biasa tidak otomatis membuat draf. |
| 2 · Lengkapi | “50 porsi ini untuk menu yang mana?” beserta pilihan resep atau Tambah resep. | Minta hanya data yang masih kurang. Tampilkan kembali ringkasan pilihan dan lanjutkan proses yang sama. |
| 3 · Periksa | Status dari layanan, misalnya “Memeriksa stok”, “Mengecek harga”, “Membandingkan pilihan”. | Tampilkan tahap yang benar-benar dilaporkan. Bila hanya ada status sedang berjalan, gunakan satu pesan sederhana. Hindari persen atau durasi rekaan. |
| 4 · Bandingkan | Kebutuhan bersih, biaya, sumber harga, jam tiba, kapasitas, risiko dan alasan rekomendasi. | Tampilkan tiga pilihan pada bagian 10.3. Tawarkan perbaikan jika semua pilihan terkendala. |
| 5 · Tinjau | Draf bernomor versi dengan perbedaan terhadap versi sebelumnya. | Tinjau, revisi, tolak atau setujui di layar keputusan bersama. Persetujuan eksplisit pemilik diperlukan. |
| 6 · Lacak | Waktu, pemicu, data acuan, tindakan layanan, status, versi, keputusan dan tautan ke hasil. | Buka dari Aktivitas meski obrolan ditutup. Tampilkan fakta yang bisa diperiksa. Jangan tampilkan instruksi sistem, penalaran internal atau log rahasia. |

**Pembagian tanggung jawab.** Taki memahami maksud, meminta klarifikasi, memanggil fungsi yang tersedia dan menjelaskan hasil. Layanan memeriksa akses serta menghitung kebutuhan, harga, opsi dan kelayakan. FE menyajikan hasil terstruktur dan mengirim pilihan pemilik. Jangan mengambil angka transaksi dari parsing teks bebas jawaban AI. Jangan menyimpan kunci layanan AI di browser.

### 10.3 Pilihan, aktivitas dan gangguan

- Buat tiga kartu setara **Beli sekarang**, **Beli bertahap**, **Tunggu**. Tampilkan total termasuk ongkir, jumlah kiriman, waktu tiba, sisa dana, stok saat produksi, risiko dan status Layak atau Terkendala. Hanya beri tanda “Saran Taki” pada pilihan yang layak dan didukung hasil layanan. Pada ponsel urutkan rekomendasi lebih dahulu dengan nama opsi tetap terlihat.
- Jika menunggu menyebabkan kekurangan, tulis misalnya “Kurang 3,5 kg saat produksi”. Jangan sembunyikan pilihan gagal. Beri langkah seperti Ubah jadwal atau Sesuaikan jumlah. Buka Lihat perhitungan untuk rincian per bahan dan waktu sumber.
- Jika ada pemicu otomatis yang valid, tampilkan kartu “Stok ayam diperkirakan kurang besok” dengan waktu pemeriksaan, alasan dan tombol Tinjau. Satu kejadian punya satu pemberitahuan yang terhubung ke aktivitasnya. Tidak ada tindakan membeli otomatis.
- Setelah 30 detik, tampilkan “Taki masih memeriksa data. Kamu bisa kembali nanti.” Sediakan Cek status berdasarkan ID proses, Lihat aktivitas, dan Buat manual. Saat kembali, temukan hasil sebelumnya sebelum memulai ulang. Cegah permintaan ganda.
- Jika AI gagal, pertahankan isian, jelaskan data mana yang masih dapat dipakai, tawarkan ulang secara aman dan akses manual. Bila harga tidak tersedia, tampilkan kebutuhan dalam satuan fisik serta biaya yang belum lengkap. Jangan menandai anggaran cukup saat ada biaya yang belum diketahui.


## 11. Rencana dan penerimaan

### 11.1 Daftar dan rincian · frame 14, 24 · L15, L20

Tampilkan periode, dasar hitungan dan akses Ubah stok di bagian atas. Jika ada beberapa rencana, tampilkan nomor, versi, waktu, jumlah bahan, total dan status. Jika kosong, tawarkan **Buat dengan Taki** dan **Buat manual**. Formulir manual tetap tersedia ketika AI tidak dapat dihubungi.

| Area | Tata letak desktop | Isi |
| --- | --- | --- |
| Daftar belanja | Sekitar 596 × 425 px | Nama, stok, perlu dibeli, harga per satuan, subtotal. Buka rincian hitungan, asal harga, penawaran, jam pesan dan tiba. |
| Ringkasan biaya | Sekitar 377 × 425 px dengan jarak 19 px | Total paling menonjol, rincian biaya, sisa atau kekurangan, status kelayakan, tombol sesuai status. |
| Ponsel | Satu kolom, daftar sebelum ringkasan | Ringkas setiap bahan menjadi kartu. Pengguna bisa memeriksa total dan rincian sebelum konfirmasi. |

**Rencana manual.** Pilih hari mulai dan lama belanja, masukkan bahan, jumlah, satuan, pemasok, harga, ongkir dan waktu kiriman. Hubungkan ke pesanan jika ada. Bedakan jumlah yang dihitung dengan jumlah yang disesuaikan pemilik. Beri alasan bila hasilnya tidak cukup. Jalankan validasi kelayakan yang sama seperti rencana dari Taki.

**Lihat perhitungan.** Buka panel per bahan. Sebutkan asal setiap angka dan satuannya. Gunakan hasil layanan untuk keputusan. Contoh rumus untuk menjelaskan angka kepada pemilik.

- Perlu dibeli = maksimum antara nol dan (pemakaian rutin + pesanan tambahan + cadangan − stok layak pakai − kiriman pasti yang tepat waktu).
- Cek saldo tepat sebelum produksi dan sesudah setiap kedatangan. Pertimbangkan kedaluwarsa, jam tiba, kapasitas serta ukuran kemasan. Kebutuhan total yang terpenuhi di akhir hari belum tentu cukup untuk produksi pagi.
- Subtotal bahan = jumlah beli × harga per satuan sepadan. Total = seluruh subtotal + ongkir sekali per kiriman. Tandai biaya yang belum lengkap.
- Dana tersedia = batas pada periode itu − pengeluaran aktual periode yang sama. Jika layanan menghitung dana terikat, tampilkan terpisah dan hindari pengurangan ganda saat penerimaan. Tampilkan “Kurang Rp…” bila melewati batas. Rencana lintas minggu perlu rincian per periode sesuai aturan layanan.

### 11.2 Keputusan dan penerimaan · frame 24–26, 32

**Simpan rencana** menyimpan draf. **Setujui rencana** adalah keputusan pemilik. **Simpan penerimaan** mencatat barang yang benar-benar datang. Jangan gunakan ketiganya untuk satu tindakan yang sama.

| Status tampilan | Tindakan dan hasil |
| --- | --- |
| Draf | Tinjau, Revisi, Tolak, Setujui rencana. Saat revisi tampilkan perubahan jumlah, waktu, total dan alasan. Versi baru membutuhkan keputusan baru. |
| Perlu ditinjau ulang | Jika stok, harga, versi, anggaran atau izin berubah, tahan keputusan. Buka versi terbaru, jelaskan perbedaan dan minta keputusan ulang. |
| Ditolak | Minta konfirmasi berisi usaha dan nomor versi. Pertahankan jejak keputusan. Tidak dapat diterima sebagai barang datang. |
| Disetujui | Konfirmasi usaha, versi, total dengan ongkir dan jadwal. Setelah sukses tampilkan “Rencana disetujui. Hubungi pemasok untuk memesan.” Stok dan pengeluaran aktual belum berubah. |
| Diterima sebagian | Tampilkan yang datang dan masih ditunggu per bahan. Catat sisa kiriman membuka formulir berikutnya dengan sisa saja. |
| Selesai | Tampilkan ringkasan aktual, stok terbaru, Lihat laporan dan Riwayat stok. Jangan sediakan tombol untuk menerima jumlah yang sama lagi. |

**Sebelum setuju.** Minta layanan memeriksa hak pemilik, versi terkini, stok, kesegaran harga dan kelayakan. Sembunyikan aksi untuk pengguna tanpa hak atau tanpa opsi layak. Jika biaya belum lengkap, harga kedaluwarsa, kapasitas tidak cukup, anggaran terlampaui atau jam tiba tidak pasti, jelaskan penyebab dan cara memperbaiki. Batas biaya tepat masih diperbolehkan.

**Catat belanja.** Dari rencana disetujui, pilih kiriman. Isi pemasok, waktu aktual dengan zona, jumlah direncanakan, sudah diterima, sisa, jumlah kali ini, satuan, harga aktual, ongkir dan mutu bila tersedia. Tampilkan pratinjau perubahan saldo dan biaya. Wajib ada satu jumlah positif. Jangan diam-diam memangkas jumlah berlebih.

**Jika koneksi putus.** Periksa transaksi sebelumnya dan gunakan kunci transaksi yang sama untuk kirim ulang isi identik. Kiriman fisik berikutnya memakai identitas baru. Sesudah server mengonfirmasi, perbarui saldo, Beranda, Rencana, laporan dan riwayat terkait. Jangan menampilkan sukses sebelum ada hasil yang sah.

## 12. Riwayat dan pengaturan

### 12.1 Riwayat dan Laporan belanja · frame 15, 30, 31, 33 · L23

1. Tampilkan transaksi aktual terbaru lebih dahulu. Cantumkan tanggal, pemasok, bahan, jumlah, ongkir, total dan rujukan kiriman. Buka rincian dengan filter periode tetap terjaga.
2. Gunakan tiga kartu untuk total pengeluaran, rata-rata per transaksi dan transaksi terbesar. Perlihatkan rentang tanggal eksplisit, jumlah transaksi dan rincian per kategori. Sediakan baris ongkir jika kategori hanya menjumlah bahan. Saat kosong jangan membagi dengan nol.
3. Pisahkan estimasi rencana, biaya aktual termasuk ongkir dan perbandingan harga bahan dengan pasar. Untuk selisih pasar gunakan jumlah aktual × (harga beli − harga pasar sepadan saat penerimaan), tanpa ongkir. Tulis “lebih mahal” atau “lebih murah”. Jika harga pembanding tidak layak, tampilkan alasan.
4. Catat biaya kiriman yang sudah diterima meski rencana belum selesai. Jangan menghitung ulang transaksi yang sama saat status rencana menjadi selesai. Tautkan satu saran yang relevan ke bahan atau rencana terkait.

### 12.2 Pengaturan dan notifikasi · frame 20, 21, 23, 28 · L24–25

- Profil menampilkan nama, email, usaha aktif, jenis, kota, pasar dan zona waktu. Edit profil membuka data yang diizinkan. Menu dan resep serta Bahan dan stok memakai halaman yang sama dengan akses dari Stok dapur.
- Atur anggaran memperlihatkan nominal, periode, awal minggu, dana terpakai, dan dampaknya pada draf aktif. Perubahan batas tidak menghapus transaksi lama.
- Lonceng membuka Notifikasi dengan status dibaca, waktu lokal, kejadian, alasan dan aksi menuju objek terkait. Pengaturan pengingat memuat sakelar aktif, batas minimum per bahan dan jadwal sesuai kemampuan layanan. Pengingat yang berjalan saat web ditutup bergantung pada server. Jangan menjanjikan pengiriman yang belum didukung.
- Saat ganti usaha, periksa isian belum disimpan, batalkan permintaan lama, kosongkan data privat yang terlihat, lalu muat usaha tujuan. Kunci cache data privat memuat identitas pengguna dan usaha. Abaikan balasan dari konteks lama. Bersihkan obrolan, draf lokal, cache privat dan langganan saat keluar. Tombol Kembali tidak boleh memperlihatkan data sesi lama.
- Server selalu memeriksa keanggotaan. Menyembunyikan menu hanya mengatur tampilan. Jangan mengirim data usaha lain ke browser untuk disaring di FE.

### 12.3 Peninjau informasi pasar · sinkronisasi L26

Gunakan tema sama dengan navigasi terpisah. Di desktop tempatkan antrean di kiri dan rincian di kanan. Di ponsel buka rincian sebagai halaman. Filter berdasarkan wilayah, bahan dan status. Rincian menampilkan komoditas, kejadian, ringkasan, wilayah, sumber asli, tanggal terbit, pembaruan dan masa berlaku.

**Verifikasi** dan **Tolak** memerlukan alasan. Tahan verifikasi bila bukti belum dapat diperiksa. Tampilkan keputusan, waktu dan pelaku dari server. Hanya informasi terverifikasi, relevan dan masih berlaku muncul di Faktor risiko. Jangan tampilkan informasi privat usaha kepada peninjau.

## 13. Kondisi antarmuka

**L27–28 · berlaku di seluruh halaman.** Siapkan contoh tiap keadaan di lingkungan pengembangan yang sudah tersedia. Galeri dan simulasi internal tidak muncul pada navigasi produksi.

| Kondisi | Yang harus terlihat | Tindakan aman |
| --- | --- | --- |
| Baru memuat | Kerangka sesuai ukuran panel, `aria-busy` dan teks singkat | Jangan menampilkan angka nol atau kilatan data usaha sebelumnya. |
| Memperbarui | Pertahankan data sah yang sama dengan waktu terakhir. | Jika data kritis berubah, periksa ulang sebelum mengizinkan keputusan. |
| Kosong | Jelaskan data yang belum diisi. | Tambah bahan pertama, Atur anggaran atau Mulai obrolan. |
| Hasil filter kosong | “Tidak ada transaksi pada periode ini.” | Ubah tanggal atau hapus filter. |
| Gangguan satu panel | Pesan lokal seperti “Harga belum bisa dimuat.” | Coba lagi di panel itu. Biarkan fitur lain berfungsi. |
| Data terlambat | Tanggal asli dan indikator “Data terakhir”. | Lihat sumber atau perbarui. Jangan melabeli sebagai harga hari ini. |
| Offline atau waktu tunggu habis | Tunjukkan bagian yang belum tersimpan atau perlu dicek. | Pertahankan input. Cek hasil server sebelum mengirim ulang transaksi. |
| Sesi habis atau akses ditolak | Bersihkan data privat. Beri penjelasan pendek. | Masuk kembali atau kembali ke usaha yang berhak. |
| Konflik perubahan | Tampilkan versi yang berubah dan perbedaan biaya bila aman. | Muat terbaru. Jangan menimpa otomatis. |
| Berhasil | Konfirmasi singkat dan hasil penting tetap muncul di halaman. | Sediakan tindakan berikutnya. Jangan mengandalkan toast saja. |
| Mode simulasi | Label “Data simulasi” pada kerangka dan hasil terkait. | Gunakan data fiktif terisolasi. Jangan memperlakukan login simulasi sebagai sesi produksi. |

### Aksesibilitas dan ketahanan

- Sediakan Lewati ke konten, landmark, judul, label, nama tombol dan fokus yang jelas. Urutan Tab mengikuti tugas. Tab lokal mendukung tombol panah. Gunakan elemen asli untuk tombol, tautan, tabel, checkbox dan radio.
- Dialog memiliki judul, deskripsi konsekuensi dan fokus terkurung selama terbuka. Untuk tindakan berisiko, mulai dari pilihan aman. Saat ditutup, pulihkan fokus.
- Gunakan `role="status"` atau `aria-live="polite"` untuk ringkasan perubahan penting. Gunakan alert untuk kegagalan mendesak. Hindari membaca setiap potongan jawaban streaming.
- Uji zoom 200%, gerak terbatas, nama usaha panjang, Rp123.456.789, 30 bahan, riwayat kosong, koneksi lambat dan papan ketik ponsel. Isi tidak boleh hilang akibat tinggi tetap atau `overflow: hidden`.
- Jangan tampilkan token, jejak error mentah atau data pribadi dalam log, URL, screenshot uji maupun teks bantuan. Gunakan aset lokal. Muat ilustrasi hero utama segera, gambar jauh di bawah layar sesuai kebutuhan.


## 14. Skenario uji

Gunakan data fiktif. Atur ulang kondisi awal untuk setiap skenario. Angka di sini adalah target untuk pengujian FE dan integrasi. Catat hasil aktual secara terpisah. Lihat juga U01–U14 dalam `docs/SPESIFIKASI-FITUR-FE.md`.

### 14.1 Memeriksa konsistensi Beranda → Taki → Rencana → Riwayat

Tanggal latihan Jumat, 25 Desember 2026. Batas Rp700.000 per minggu mulai Senin. Target tiga hari, tanpa tambahan, cadangan, ongkir atau kiriman tertunda.

| Bahan | Kebutuhan | Stok | Perlu beli | Harga | Subtotal |
| --- | ---: | ---: | ---: | ---: | ---: |
| Ayam ras | 1,5 kg × 3 | 2 kg | 2,5 kg | Rp38.500/kg | Rp96.250 |
| Cabai merah | 0,4 kg × 3 | 0,4 kg | 0,8 kg | Rp56.000/kg | Rp44.800 |
| **Total** | | | | | **Rp141.050** |

| Data awal | Dana tersedia | Sisa setelah rencana |
| --- | ---: | ---: |
| A · Belum ada pengeluaran minggu ini, sesuai contoh angka pada frame 14 dan 19 | Rp700.000 | Rp558.950 |
| B · Riwayat juga berisi Rp272.000 pada 22 Des dan Rp184.000 pada 19 Des. Hanya transaksi 22 Des masuk minggu 21–27 Des. | Rp428.000 | Rp286.950 |

Gunakan B bila seluruh transaksi contoh ditampilkan bersama. Sebelum barang datang, beri label **perkiraan sisa**. Setelah penerimaan penuh dengan harga yang sama dan tanpa pemakaian baru, stok ayam menjadi 4,5 kg, cabai 1,2 kg, pengeluaran minggu ini Rp413.050 dan total Desember Rp597.050. Mengulangi permintaan identik tidak menambah transaksi. Mengubah rentang laporan ke minggu berjalan harus menampilkan Rp413.050.

### 14.2 Keputusan agen, penerimaan dan stok

Contoh A07 dari `docs/USER-FLOW.md` berdiri sendiri. Stok awal 7 kg. Sisa anggaran Rp700.000. Pemakaian 3,5 kg per hari selama tiga hari, tambahan 50 porsi × 70 g, cadangan 3,5 kg dan belum ada kiriman pasti. Kebutuhan bersih **10,5 + 3,5 + 3,5 − 7 = 10,5 kg**.

| Uji | Hasil yang diharapkan |
| --- | --- |
| Masukkan 50 porsi tanpa menu saat ada dua resep ayam. Pilih resep lalu kirim ulang ID pesanan yang sama. | Taki meminta pilihan. Tambahan tepat 3,5 kg sekali. |
| Beli sekarang, Rp39.000/kg + Rp288.000 bahan lain + Rp2.500 satu kali ongkir | Total Rp700.000, sisa Rp0. Layak bila semua batas lain terpenuhi. |
| Ubah ongkir jadi Rp2.501 | Lebih Rp1. Tahan persetujuan dan jelaskan alasan. Versi lama juga tidak boleh disetujui. |
| Bertahap 7 kg dan 3,5 kg dengan dua ongkir masing-masing Rp2.500 | Total Rp702.500. Kurang Rp2.500. |
| Tunggu setelah produksi dua hari dan pesanan tambahan | Perlu 10,5 kg sebelum kiriman, tersedia 7 kg. Kurang 3,5 kg saat dibutuhkan. |
| Setujui versi layak. Terima 8 kg ayam + ongkir Rp2.500 saja. Harga pasar Rp38.750/kg. | Persetujuan tetap 7 kg. Penerimaan membuat stok 15 kg, biaya Rp314.500 dan selisih bahan Rp2.000 lebih mahal. |
| Ulang transaksi yang sama lalu terima 2,5 kg dengan identitas baru | Stok tetap 15 kg lalu 17,5 kg. Jika bahan lain belum diterima, rencana masih terbuka. |
| Uji terpisah dari stok 7 kg. Catat 500 g keluar, lalu coba keluarkan 8 kg. | Stok menjadi 6,5 kg. Pengeluaran kedua ditolak dan stok tetap 6,5 kg. |

### 14.3 Pemeriksaan lintas fitur

- [ ] A dan B adalah dua UMKM berbeda. Coba ganti usaha ketika jawaban Taki masih dimuat. B tidak melihat stok, draf, jawaban atau laporan A, termasuk lewat tautan lama.
- [ ] Uji peninjau. Berita ditolak atau kedaluwarsa tidak muncul di risiko. Ganti wilayah dan periksa sumber yang relevan.
- [ ] Uji komoditas dengan dan tanpa tujuh tanggal prediksi. Tidak ada garis, angka atau diagnosis palsu saat data tidak layak.
- [ ] Matikan AI atau tunggu lebih dari 30 detik. Harga tersimpan dan rencana manual tetap dapat dipakai. Cek status tidak menggandakan draf.
- [ ] Uji dua pemeriksaan server untuk kejadian sama saat web ditutup, lalu matikan pengingat. Hanya satu notifikasi awal dan tidak ada kejadian baru yang dikirim setelah dinonaktifkan.
- [ ] Coba kembali, muat ulang, penolakan, versi usang dan koneksi putus sesudah klik Simpan. Periksa stok serta transaksi di seluruh layar.
- [ ] Periksa desktop 1280 × 832, hero 1280 × 808, tablet 768 px dan web ponsel 360 serta 390 px. Jalankan alur inti dengan keyboard dan zoom 200%.
- [ ] Uji performa multiuser, pemulihan data dan batas AI bersama BE sesuai U11 dan U14. Bukti screenshot FE saja belum memverifikasi keduanya.

## 15. Penyerahan

### 15.1 Cara memasang panduan

1. Jika memakai paket ZIP, ekstrak ke folder sementara. Dari hasil ekstrak, salin `docs/DESIGN.md` dan folder `src/assets/takita/` ke lokasi yang sama di dalam `apps/web/`. Gabungkan isi folder seperlunya. Periksa perbedaan jika file tujuan sudah ada. Jangan mengganti seluruh folder `src` atau `docs`.
2. Jika memakai Markdown saja, tempatkan sebagai `apps/web/docs/DESIGN.md`. Periksa aset yang tersedia sebelum mengaktifkan aturan font. Hindari impor yang mengarah ke file kosong. Dokumen dan paket tidak otomatis mengubah tampilan aplikasi.
3. Buka OpenCode dari `apps/web/`. Sebutkan `docs/DESIGN.md` secara eksplisit di awal sesi. Agar konsisten sepanjang sesi baru, tim dapat menambahkan satu baris rujukan pada `AGENTS.md` saat memperbarui panduan repo. Jangan menganggap dokumen selalu dibaca otomatis.

### 15.2 Prompt pembuka yang bisa langsung dipakai

```text
Baca AGENTS.md, docs/DESIGN.md, docs/STRUKTUR-FE.md,
docs/CODING-CONVENTIONS.md, docs/USER-FLOW.md dan docs/SPESIFIKASI-FITUR-FE.md.
Periksa struktur, aset, tema dan komponen FE saat ini. Pakai Takita dan Taki
sebagai identitas visual. Laporkan perbedaan dengan panduan, file FE yang
perlu disentuh, komponen yang bisa dipakai ulang dan urutan pengerjaannya.
Tahap ini hanya audit. Jangan ubah file, Figma, BE, kontrak API atau Git.
```

**Contoh prompt tahap implementasi pertama setelah audit**

```text
Ikuti aturan repo serta docs/DESIGN.md bagian 1–5, 13 dan 15.
Kerjakan hanya fondasi tampilan Takita dalam apps/web. Sesuaikan font lokal,
token Tailwind, logo, Button, Input, StatusBadge, dan kerangka navigasi
responsif dengan komponen yang sudah ada. Jaga fungsi dan tes lama.
Gunakan aset Taki yang tersedia. Jangan menambah peta, mengedit Figma,
mengubah BE atau memasang paket baru. Periksa hasil di 1280 dan 360 px.
Laporkan file berubah, hasil pemeriksaan dan yang belum dapat diuji.
```

### 15.3 Urutan kerja yang disarankan

| Tahap | Cakupan kecil untuk satu rangkaian perubahan | Selesai bila |
| --- | --- | --- |
| 1 | Tema, aset, komponen bersama, navigasi | Tidak ada konflik font atau tombol lama. Sidebar dan navigasi bawah dapat dipakai. |
| 2 | Halaman awal, akun, pendaftaran | Bisa masuk ke usaha baru, memilih dan menambah bahan, atau langsung cek harga. |
| 3 | Beranda, harga, stok dan resep | Angka dan konteks konsisten. Data kosong atau belum layak punya jalan keluar. |
| 4 | Pesanan, pemasok, rencana manual dan keputusan | Hitungan dan versi bisa ditinjau tanpa ketergantungan pada AI. |
| 5 | Tanya Taki dan aktivitas | Percakapan menghasilkan tindakan terstruktur menuju layar keputusan yang sama. |
| 6 | Penerimaan, laporan, pengingat dan peninjau | Stok dan biaya terhubung. Hak akses dan skenario gagal teruji. |

Untuk tiap tahap minta kondisi normal, kosong, memuat, gagal, data lama, akses terbatas dan layar kecil sesuai kebutuhan. Mode mock memakai struktur data yang sama dengan jalur integrasi. Tunda klaim keberhasilan integrasi sampai layanan asli diuji.

### 15.4 Pemeriksaan sebelum menyerahkan perubahan

Dari `apps/web/` periksa dahulu skrip di `package.json`. Pada starter yang menjadi acuan, jalankan pemeriksaan berikut ketika implementasi sudah dilakukan.

```sh
git status --short
git diff --stat
git diff --check
npm run check:scope
npm run check
```

Gunakan `npm run dev:mock` di terminal terpisah untuk mengecek tampilan dengan data uji. Periksa juga file baru yang belum terlacak. Jangan menjalankan format seluruh proyek tanpa memeriksa cakupan. Jangan mengubah file BE untuk meloloskan pemeriksaan.

**Daftar selesai untuk satu layar**

- [ ] Ada kode fitur L, alur A dan nomor frame bila tersedia. Setiap tambahan di luar frame punya tujuan yang jelas.
- [ ] Token, font, ikon, lebar, jarak, judul dan maskot sesuai panduan. Tidak ada nama usaha contoh atau label simulasi yang salah di produksi.
- [ ] Semua tindakan punya tujuan, status proses, hasil dan jalur pemulihan. Aksi berisiko meminta konfirmasi. Tidak ada tombol pajangan.
- [ ] Bandingkan screenshot lokal dengan frame pada ukuran sama. Periksa garis tepi, baseline teks, dekorasi, tombol, angka panjang dan fokus keyboard. Jangan mengunggah atau mengubah file Figma.
- [ ] Sebutkan file yang berubah, pemeriksaan yang benar-benar dijalankan, hasil dan kendala. Catat yang belum diuji. Jangan menyatakan semua layar lolos hanya karena build berhasil.

## 16. Indeks Figma

Tautan membuka frame sumber untuk dibandingkan secara visual. Lihat nomor bagian dokumen dan kode layar FE di kolom tengah. Fitur tanpa frame khusus mengikuti komponen dan perilaku di bagian terkait. Frame peta dikecualikan.

| Frame sumber | Bagian · layar FE | Hal utama yang diperiksa |
| --- | --- | --- |
| [01 · Halaman awal](https://www.figma.com/design/EwYoBe29a4COL4GFhK9ML8/umkm?node-id=41-30) | 6 · L01 | Dua tindakan hero dan logo |
| [02 · Buat akun](https://www.figma.com/design/EwYoBe29a4COL4GFhK9ML8/umkm?node-id=41-89) | 6 · L03 | Validasi akun baru |
| [03 · Masuk](https://www.figma.com/design/EwYoBe29a4COL4GFhK9ML8/umkm?node-id=41-135) | 6 · L02 | Akses usaha sesuai sesi |
| [04 · Lupa kata sandi](https://www.figma.com/design/EwYoBe29a4COL4GFhK9ML8/umkm?node-id=41-178) | 6 · L04 | Tautan pemulihan |
| [05 · Cara kerja](https://www.figma.com/design/EwYoBe29a4COL4GFhK9ML8/umkm?node-id=41-216) | 6 · L01 | Langkah dan ajakan mendaftar |
| [06 · Profil usaha](https://www.figma.com/design/EwYoBe29a4COL4GFhK9ML8/umkm?node-id=41-253) | 6 · L05 | Identitas usaha |
| [07 · Menu jualan](https://www.figma.com/design/EwYoBe29a4COL4GFhK9ML8/umkm?node-id=41-342) | 6 · L05, L10 | Pilihan menu khusus |
| [08 · Kebutuhan bahan](https://www.figma.com/design/EwYoBe29a4COL4GFhK9ML8/umkm?node-id=41-432) | 6 · L05, L10 | Pemilihan bahan dan takaran |
| [09 · Stok awal](https://www.figma.com/design/EwYoBe29a4COL4GFhK9ML8/umkm?node-id=41-588) | 6 · L05, L09 | Stok aktual |
| [10 · Anggaran awal](https://www.figma.com/design/EwYoBe29a4COL4GFhK9ML8/umkm?node-id=41-726) | 6 · L05, L24 | Batas per minggu |
| [11 · Beranda](https://www.figma.com/design/EwYoBe29a4COL4GFhK9ML8/umkm?node-id=41-826) | 7 · L06 | Sapaan, metrik, tren dan stok |
| [12 · Harga bahan](https://www.figma.com/design/EwYoBe29a4COL4GFhK9ML8/umkm?node-id=41-1132) | 8 · L07–08 | Grafik, sumber dan tanggal |
| [13 · Stok dapur](https://www.figma.com/design/EwYoBe29a4COL4GFhK9ML8/umkm?node-id=41-1388) | 9 · L09 | Sisa hari dan status |
| [14 · Rencana belanja](https://www.figma.com/design/EwYoBe29a4COL4GFhK9ML8/umkm?node-id=41-1617) | 11 · L15, L20 | Jumlah bersih dan perkiraan biaya |
| [15 · Riwayat](https://www.figma.com/design/EwYoBe29a4COL4GFhK9ML8/umkm?node-id=41-1810) | 12 · L23 | Transaksi aktual |
| [16 · Tanya Taki](https://www.figma.com/design/EwYoBe29a4COL4GFhK9ML8/umkm?node-id=41-2045) | 10 · L16 | Tiga saran awal |
| [17 · Taki • Stok](https://www.figma.com/design/EwYoBe29a4COL4GFhK9ML8/umkm?node-id=41-2258) | 10 · L16, L19 | Kekurangan dan total |
| [18 · Taki • Harga](https://www.figma.com/design/EwYoBe29a4COL4GFhK9ML8/umkm?node-id=41-2466) | 10 · L07, L16 | Perubahan harga |
| [19 · Taki • Anggaran](https://www.figma.com/design/EwYoBe29a4COL4GFhK9ML8/umkm?node-id=41-2676) | 10 · L16, L19 | Dana tersedia |
| [20 · Notifikasi](https://www.figma.com/design/EwYoBe29a4COL4GFhK9ML8/umkm?node-id=41-2867) | 12 · L25 | Akses ke objek asal |
| [21 · Pengaturan](https://www.figma.com/design/EwYoBe29a4COL4GFhK9ML8/umkm?node-id=41-3059) | 12 · L24 | Akun dan pintasan |
| [22 · Ubah stok](https://www.figma.com/design/EwYoBe29a4COL4GFhK9ML8/umkm?node-id=41-3278) | 9 · L09 | Saldo sebelum dan sesudah |
| [23 · Atur anggaran](https://www.figma.com/design/EwYoBe29a4COL4GFhK9ML8/umkm?node-id=41-3440) | 12 · L24 | Periode dan dampak perubahan |
| [24 · Rencana tersimpan](https://www.figma.com/design/EwYoBe29a4COL4GFhK9ML8/umkm?node-id=41-3604) | 11 · L20 | Status draf dan keputusan |
| [25 · Catat belanja](https://www.figma.com/design/EwYoBe29a4COL4GFhK9ML8/umkm?node-id=41-3797) | 11 · L22 | Jumlah serta harga aktual |
| [26 · Belanja selesai](https://www.figma.com/design/EwYoBe29a4COL4GFhK9ML8/umkm?node-id=41-3994) | 11 · L22 | Konfirmasi dan tautan hasil |
| [27 · Menu dan resep](https://www.figma.com/design/EwYoBe29a4COL4GFhK9ML8/umkm?node-id=41-4154) | 9 · L10 | Menu dan daftar bahan |
| [28 · Edit profil](https://www.figma.com/design/EwYoBe29a4COL4GFhK9ML8/umkm?node-id=41-4350) | 12 · L24 | Usaha aktif tetap benar |
| [29 · Tambah bahan](https://www.figma.com/design/EwYoBe29a4COL4GFhK9ML8/umkm?node-id=41-4515) | 9 · L09 | Satuan dan validasi |
| [30 · Laporan belanja](https://www.figma.com/design/EwYoBe29a4COL4GFhK9ML8/umkm?node-id=41-4680) | 12 · L23 | Rincian biaya per periode |
| [31 · Riwayat terbaru](https://www.figma.com/design/EwYoBe29a4COL4GFhK9ML8/umkm?node-id=41-4876) | 12 · L23 | Transaksi muncul sekali |
| [32 · Stok setelah belanja](https://www.figma.com/design/EwYoBe29a4COL4GFhK9ML8/umkm?node-id=41-5111) | 9 · L09, L12 | Stok berubah sesuai penerimaan |
| [33 · Laporan terbaru](https://www.figma.com/design/EwYoBe29a4COL4GFhK9ML8/umkm?node-id=41-5340) | 12 · L23 | Total laporan ikut berubah |
| [34 · Ubah takaran](https://www.figma.com/design/EwYoBe29a4COL4GFhK9ML8/umkm?node-id=41-5536) | 9 · L10 | Kembali ke resep |
| [35 · Cek email](https://www.figma.com/design/EwYoBe29a4COL4GFhK9ML8/umkm?node-id=41-5766) | 6 · L04 | Kirim ulang dan masuk |

**Catatan pemeliharaan.** Jika desain disepakati berubah, perbarui aturan bersama di satu tempat. Catat tanggal, frame, keputusan dan halaman terdampak. Sinkronkan perubahan perilaku dengan pemilik spesifikasi FE dan BE. Pertahankan data uji terpisah dari contoh visual.
