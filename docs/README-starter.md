# Kolektif AI | Web Restock UMKM

Starter monorepo untuk tim frontend dan backend. Demo berjalan tanpa akun, API key, atau database. Harga sintetis, tanpa transaksi, tanpa penyimpanan stok. Gunakan data contoh saja.

| Lokasi | Isi |
|---|---|
| apps/web | React, Vite, Tailwind CSS, konfigurasi shadcn/ui, Recharts, klien Supabase |
| apps/api | FastAPI, kalkulator, pembacaan usaha, tes dan Dockerfile |
| db/migrations | SQL awal untuk tabel usaha dengan RLS |
| data/sample dan ml | CSV sintetis dan evaluasi dua metode dasar |
| tests | Pengujian browser Playwright |
| .github | GitHub Actions dan templat pull request |

## Mulai di Windows

Siapkan Git, Python 3.12 dengan Python Launcher dan Node.js 24 LTS beserta npm. Ekstrak ZIP. Buka folder kolektif-ai yang berisi README.md di VS Code. Jalankan dua terminal PowerShell dari folder itu. Koneksi internet diperlukan untuk instalasi pertama.

### Terminal 1 — API

~~~powershell
cd apps/api
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
~~~

Periksa [health](http://127.0.0.1:8000/health) dan [Swagger UI](http://127.0.0.1:8000/docs). Biarkan proses hidup.

### Terminal 2 — Web

~~~powershell
cd apps/web
npm.cmd ci
npm.cmd run dev
~~~

Buka [aplikasi](http://localhost:5173). Tekan **Hitung belanja**. Nilai awal menghasilkan 10,5 kg ayam, Rp409.500 untuk ayam, total Rp700.000 dan sisa Rp0. Ganti ongkir menjadi 2501 lalu hitung ulang. Muncul kelebihan Rp1. Ongkir dan biaya lain selalu ditambahkan sesuai input. Hanya masukkan kiriman yang pasti tiba tepat waktu. Simulasi belum memeriksa kapasitas, kedaluwarsa atau harga aktual.

Hentikan dengan Ctrl+C di tiap terminal. Untuk menjalankan kembali, ulangi perintah terakhir di masing-masing folder. Setelah perubahan dependensi, ulangi instalasi. Tidak perlu aktivasi PowerShell.

### Linux atau macOS

~~~bash
cd apps/api
python3.12 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python -m uvicorn app.main:app --reload --port 8000
~~~

Di terminal lain dari root, jalankan cd apps/web lalu npm ci dan npm run dev.

## Pengujian

- Dari apps/api di Windows jalankan `.\.venv\Scripts\python.exe -m unittest -v`. Di Linux/macOS gunakan `.venv/bin/python -m unittest -v`.
- Dari apps/web jalankan `npm.cmd run build` untuk membuat dist. Di Linux/macOS gunakan npm.
- Untuk uji browser, biarkan kedua server hidup lalu dari root jalankan perintah berikut di PowerShell.

~~~powershell
$python = ".\apps\api\.venv\Scripts\python.exe"
& $python -m pip install playwright
& $python -m playwright install chromium
& $python tests/browser.py
~~~

Untuk mencoba evaluasi terpisah dari root gunakan Python 3.12.

~~~powershell
py -3.12 -m venv ml/.venv
.\ml\.venv\Scripts\python.exe -m pip install -r ml/requirements.txt
.\ml\.venv\Scripts\python.exe ml/baseline.py
~~~

Nilai MAE hanya memeriksa alur evaluasi pada data sintetis. Grafik web memakai contoh statis dari API. Gemini, cron dan model produksi masih perlu dikembangkan.

## GitHub

Buat repositori GitHub kosong bernama kolektif-ai tanpa README, lisensi atau gitignore. Dari folder yang memuat README.md ini ganti USERNAME dengan nama akun atau organisasi.

~~~powershell
git init -b main
git add .
git status
git commit -m "chore: initialize Kolektif AI monorepo"
git remote add origin https://github.com/USERNAME/kolektif-ai.git
git push -u origin main
~~~

Sebelum commit, periksa hasil git status. Hanya .env.example yang boleh terlacak dari kelompok file .env. Jika Git meminta identitas, isi git config user.name dan git config user.email dengan nama dan email GitHub Anda kemudian ulangi commit. Gunakan login GitHub ketika diminta.

Anggota lain cukup menjalankan git clone URL_REPO lalu mengikuti instalasi. Untuk fitur baru, mulai dari main terbaru.

~~~powershell
git switch main
git pull --ff-only
git switch -c feat/K01-ruang-usaha
~~~

Setelah mengubah kode, jalankan tes, tambahkan file terkait dengan git add, commit lalu jalankan git push -u origin HEAD. Buka pull request ke main, sertakan kode kebutuhan dan bukti uji, tunggu CI dan satu peninjau. Workflow menjalankan tes API, build dan uji browser.

## Integrasi

Lihat [panduan Supabase, Railway dan Vercel](docs/integrasi.md). Jika port 8000 dipakai, jalankan API dengan --port 8001 dan ubah VITE_API_URL di apps/web/.env ke http://127.0.0.1:8001 lalu mulai ulang Vite. Jika port 5173 dipakai, hentikan server lama atau sesuaikan port Vite dan WEB_ORIGINS di apps/api/.env. Jalankan pengujian browser pada port standar.
