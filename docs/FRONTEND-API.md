# Integrasi Frontend dan feat/tor

Acuan audit adalah Frontend pada cf70293 dan feat/tor pada ba10bf3. Keduanya memakai skema dan perintah workspace yang sama. Tutorial di feat/tor menyimpan kunjungan di browser. Pencarian, pilihan panduan, pratinjau, filter tabel, dan pengelompokan laporan bisa memakai data yang sudah dimuat.

Kedua cabang memakai demoService untuk workspace, chat, harga dan peninjauan. Di luar mode mock fungsi itu melempar galat sebelum fetch. Form akun pratinjau juga masih simulasi. Mengatur VITE_API_URL saja hanya mengarahkan panggilan HTTP yang sudah ada, termasuk kalkulator dan pemeriksaan akses usaha. Modul [takita-fetch.mjs](takita-fetch.mjs) berdiri sendiri dan tidak diimpor aplikasi.

## Menjalankan API

1. Pada basis data Supabase baru jalankan skrip db/migrations 001 sampai 005 secara berurutan. Pada basis data yang sudah dimigrasi, jalankan hanya skrip yang belum diterapkan. Gunakan akun koneksi backend yang dapat menjalankan SET ROLE takita_api. Jangan berikan peran ini ke anon atau authenticated.
2. Dari apps/api instal requirements.txt dan isi .env dengan DATABASE_URL PostgreSQL, SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY dan WEB_ORIGINS berisi origin browser yang dipisahkan koma. Gunakan localhost atau HTTPS untuk autentikasi. GEMINI_API_KEY opsional.
3. Jalankan python -m uvicorn app.main:app --port 8000 lalu buka http://127.0.0.1:8000/docs. Kontrak JSON tersedia di [openapi.json](openapi.json). Semua path di bawah memakai awalan /v1. B berarti /businesses/{business_id}.
4. Isi katalog markets, prices, forecasts, recipe_templates dan market_signals dari sumber yang dipercaya. Berkas db/tests hanya untuk database uji kosong. Nama pasar bebas tersimpan di profil. Prediksi memerlukan data pasar untuk kota dan bahan tersebut.

## Memanggil API

Contoh Node.js dari direktori docs dengan variabel lingkungan untuk akun uji terkonfirmasi.

```js
import { takita } from './takita-fetch.mjs'
const base = 'http://127.0.0.1:8000'
const session = await takita(base).login({
  email: process.env.TEST_EMAIL,
  password: process.env.TEST_PASSWORD,
})
const api = takita(base, session.access_token)
const [usaha] = await api.listBusinesses()
if (usaha) {
  const workspace = await api.getWorkspace(usaha.id)
  console.log(workspace.profile.name)
}
await api.logout()
```

Gunakan Authorization Bearer dengan access_token Supabase untuk semua permintaan privat dan Content-Type application/json untuk JSON. Pembuatan usaha perlu Idempotency-Key. Pakai kembali kunci yang sama saat mengulang pengiriman yang sama. ID usaha berasal dari respons server. Untuk pemulihan, proses tautan email Supabase di klien dan gunakan access token sesi pemulihan untuk reset. Modul contoh tidak mengelola penyegaran token.

| Tampilan | Metode dan jalur | Input |
|---|---|---|
| Akun | POST /auth/login, /auth/register | email, password. Registrasi juga memerlukan name dan confirmPassword. Nilai mode sesuai formulir boleh dikirim |
| Pemulihan dan keluar | POST /auth/recover, /auth/verify-recovery, /auth/reset, /auth/logout | email untuk recover, token_hash untuk verify-recovery, password dan confirmation untuk reset, token untuk reset dan logout |
| Kalkulator publik | GET /demo/prices, POST /demo/estimate | Plan dari shopping/schemas.ts |
| Akun dan usaha | GET /me, /businesses, /workspace/businesses | Daftar profil lengkap di /workspace/businesses |
| Onboarding | GET /workspace/onboarding-menus, POST /workspace/businesses | {profile,kitchen?} dengan ingredients dan recipe opsional atau null |
| Dasbor, dapur, rencana, riwayat stok, aktivitas, notifikasi | GET B/workspace | Satu snapshot sesuai workspaceSchema |
| Semua perubahan workspace | POST B/workspace/commands | Objek WorkspaceCommand langsung. Respons berupa snapshot baru |
| Chat | POST B/agent/chat | {question,context?} dengan ingredient dan market |
| Harga | GET B/price-forecast | Query ingredient, market, scenario. normal memakai data katalog. short dan stale menyembunyikan prediksi untuk simulasi. failure menghasilkan 503 |
| Informasi aktif | GET /market-signals/active | Query ingredient dan city. Hanya terverifikasi dan berlaku menurut WIB |
| Peninjau | GET /market-signals, POST /market-signals/review | {id,version,decision,reason,sourceReviewed}. decision bernilai verified atau rejected |
| Riwayat dan laporan | GET B/history, B/reports/spending | Query from dan to dalam YYYY-MM-DD, keduanya opsional |

Peran peninjau ditentukan admin lewat app_metadata.role bernilai reviewer pada Supabase. Identitas keputusan berasal dari sesi. Verifikasi membutuhkan bukti dan konfirmasi pemeriksaan sumber. Muat ulang jika mendapat 409.

## Perubahan setelah audit

Jalankan [migrasi 005](../db/migrations/005_workspace_inputs.sql) setelah 004 sebelum memakai API 0.5. Migrasi mempertahankan riwayat anggaran dan menandai bahan buah yang tercatat di workspace. Bahan butir dari API lama tetap bulat sampai digunakan sebagai buah di workspace.

- Gunakan form login dengan api.signIn(form) untuk memperoleh session dan klien api yang terikat token. GET /me menyediakan userId, role dan businesses dari sesi server. Simpan pilihan UUID usaha di sisi klien dan panggil api.forBusiness(id).getPriceForecast(filters, signal).
- Untuk pemulihan, kirim email dengan recover(email). Jika tautan berisi token_hash dari templat Supabase, panggil resetWithRecovery(token_hash, {password, confirmation}). Jika sudah memiliki sesi pemulihan, gunakan reset dengan access token sesi itu. Jangan menyimpan token di log. Lihat [templat email Supabase](https://supabase.com/docs/guides/auth/auth-email-templates).
- GET B/workspace/defaults atau api.forBusiness(id).getDefaults() memberi nilai awal start, arrival, readyAt, validUntil dan time menurut zona usaha. Gunakan saat membuka formulir baru saja. Jadwal awal memakai besok, penerimaan memakai waktu saat ini. Jangan mengganti tanggal pada transaksi tersimpan.
- budget null menonaktifkan batas dan pengingat sejak tanggal lokal berjalan. Nilai 0 menetapkan batas nol. Saat batas mati available_rp bernilai null. Rencana tetap dapat disetujui bila pemeriksaan lain lulus.
- kitchen.portions opsional, antara 1 dan 10.000, disimpan di resep saat recipe disertakan. Nilai quantity bahan mentah boleh ikut dikirim dan harus sesuai recipe.lines. Format lama tanpa quantity dan portions tetap diterima. Jumlah porsi resep lama tetap terjaga saat diedit.
- Alasan dan tujuan agen menerima teks panjang. Bahan onboarding tidak lagi dibatasi 100 baris. Jumlah buah mendukung tiga desimal di workspace. Harga tetap rupiah bulat.
- Laporan menerima kedua tanggal, satu batas atau tanpa batas. Nilai kosong diabaikan. Urutan tanggal terbalik menghasilkan 422.
- Pengujian tambahan menggunakan apps/api/input_smoke.py hanya pada database lokal takita_test dengan migrasi 001?005 dan db/tests/seed_api.sql. Skrip membuat data uji.

## Perintah workspace

Kirim objek dengan type dan kolom berikut. Struktur lengkap setiap objek ada di OpenAPI dan features/businesses/commands.ts kedua cabang.

| type | Kolom |
|---|---|
| profile | profile termasuk budget, market, timezone dan id usaha |
| ingredient | ingredient, reason |
| movement | ingredientId, quantity, kind (usage atau damage), reason |
| recipe | recipe berisi id, name, lines |
| order | order tanpa lines. Server menyalin bahan resep |
| quote | quote berisi pemasok, harga, ongkir, waktu tiba dan kedaluwarsa |
| plan | id, version, input berisi start, days, supplier, arrival, shipping, lines |
| decision | id, version, decision (approve atau reject) |
| receipt | id, planId, time, shipping, lines |
| run | id, goal, days, orderIds, scenario |
| continue-run | id, orderIds |
| finish-run | id |
| read-notifications | ids |
| alert-rule | ingredientId, minimum, enabled |

Contoh pemakaian setelah login, dengan id bahan dari workspace.

```js
await api.sendWorkspaceCommand(usaha.id, {
  type: 'movement', ingredientId, quantity: 0.5, kind: 'usage', reason: 'Produksi pagi',
})
```
