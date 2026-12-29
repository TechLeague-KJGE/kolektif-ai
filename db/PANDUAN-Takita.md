# Kolektif AI · Migrasi 002

Ekstrak ZIP di root repo. Gunakan db/migrations/001_businesses.sql dari repo. File 002 hanya dijalankan sekali setelah 001. Sesuai kamus Notion 43f1987285408015a05cc48237405b66 tanpa peta.

## Uji Docker terpisah lewat Git Bash
Gunakan nama container baru. Database uji tanpa port publik. Skrip local_auth hanya meniru identitas Supabase untuk tes, tidak memvalidasi JWT. Jangan pasang di server aplikasi.

```bash
(
set -e
docker run -d --name takita-test -e POSTGRES_PASSWORD="$(openssl rand -hex 24)" postgres:16
for i in {1..60}; do
  if docker exec takita-test pg_isready -h 127.0.0.1 -U postgres; then break; fi
  sleep 1
done
for f in db/tests/local_auth.sql db/migrations/001_businesses.sql db/tests/legacy.sql db/migrations/002_takita.sql db/tests/check.sql; do
  docker exec -i takita-test psql -X -U postgres -v ON_ERROR_STOP=1 < "$f"
done
docker exec takita-test psql -U postgres -c "select name,city,onboarding_step from businesses"
)
```

Harapkan PASS dan Warung lama / Belum diisi / 1. Data uji check.sql di-rollback. legacy.sql sengaja menyisakan contoh usaha. Untuk menghapus hanya container uji beserta volume anonimnya setelah selesai, jalankan `docker rm -fv takita-test`.

## Supabase untuk aplikasi
Cadangkan database dan coba di staging. Gunakan SQL Editor dengan akun admin yang dapat membuat role. Jangan jalankan db/tests. Cek dahulu
```sql
select to_regclass('public.businesses'),to_regclass('public.ingredients'),to_regrole('takita_api');
```
Jika ketiganya NULL, jalankan 001 dari repo. Bila businesses sudah ada, pastikan sama dengan 001 termasuk policy owner_access dan lewati 001. Bila ingredients atau role sudah ada, periksa riwayat migrasi sebelum melanjutkan. Jalankan seluruh 002 sekaligus. Jika gagal sebelum COMMIT lakukan ROLLBACK pada sesi yang sama, perbaiki penyebab lalu ulangi. Sesudah commit gunakan migrasi korektif atau pemulihan cadangan, jangan menghapus tabel berisi data.

```sql
select tablename,rowsecurity from pg_tables where schemaname='public' order by 1;
select tablename,policyname,roles,cmd from pg_policies where schemaname='public' order by 1,2;
select id,name,city,business_type,timezone from public.businesses where onboarding_step=1;
```
Harapkan 19 tabel aplikasi dengan rowsecurity=true. Lengkapi kota, jenis usaha dan zona waktu yang benar untuk baris lama sebelum menyelesaikan onboarding. Pasar dan templat kosong sampai diisi admin.

## FastAPI
GET /v1/businesses tetap memakai SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY dan Bearer token pengguna melalui PostgREST. Di Git Bash dari apps/api gunakan `./.venv/Scripts/python.exe -m uvicorn app.main:app --reload --port 8000` setelah dependensi dan variabel lingkungan disiapkan. Uji dengan token pengguna di header Authorization. /health tidak menguji koneksi database.

002 mencabut INSERT dan UPDATE langsung milik authenticated pada businesses dari 001. authenticated dapat membaca data sendiri dan katalog kecuali request_keys yang khusus API. anon tidak diberi akses. takita_api adalah NOLOGIN dan tidak diberikan otomatis ke siapa pun. Untuk endpoint tulis mendatang, siapkan login backend khusus NOINHERIT tanpa BYPASSRLS, bukan pemilik tabel. Admin memberikan GRANT takita_api TO nama_login_backend. Jangan berikan role ini ke klien. Pakai koneksi PostgreSQL privat, verifikasi JWT di server, lalu dalam satu transaksi lakukan SET LOCAL ROLE takita_api dan SELECT set_config('request.jwt.claim.sub', $1, true) dengan parameter UUID sub terverifikasi, bukan input formulir. Gunakan koneksi yang sama sampai COMMIT/ROLLBACK. Uji auth.uid() di staging. Jangan memakai service_role untuk uji RLS.

## Batas transaksi
purchase_items menambah plan_id agar kedua FK gabungan menjamin satu rencana. available_rp menyimpan nilai nonnegatif sesuai kamus. Simpan selisih negatif sebagai hasil perhitungan API. Saat menulis struk, periksa request_keys dan hash, kunci rencana serta bahan berurutan dengan FOR UPDATE, periksa versi, unit resep, saldo dan kelengkapan baris. Hitung SUM(delta), tolak saldo stok negatif, bulatkan biaya ke atas per baris, cocokkan total. Tulis struk, rincian, mutasi, versi bahan, status completed, notifikasi dan hasil idempotensi dalam transaksi yang sama. Aturan agregat ini tanggung jawab layanan. Migrasi tidak membuat endpoint, RPC atau seed produksi.
