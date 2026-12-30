# Audit input Frontend dan feat/tor

29 Desember 2026. Acuan origin/Frontend cf70293 dan origin/feat/tor ba10bf3 setelah fetch, dibandingkan dengan backend lokal di main termasuk perubahan yang belum di-commit.

## Tindak lanjut API 0.5

Bagian di bawah merekam kondisi sebelum perbaikan. [Panduan integrasi terkini](FRONTEND-API.md) memuat perubahan dan migrasi 005. Kasus anggaran, periode, pecahan, input panjang, 101 bahan dan porsi resep diuji di PostgreSQL sementara. Respons HTTP juga diuji dengan skema Zod kedua cabang. Verifikasi pemulihan memakai respons Supabase simulasi.

Frontend tetap memakai mock. Penggunaan sesi server, nilai tanggal dinamis, pengiriman portions dan penggantian pemanggilan mock memerlukan integrasi pada aplikasi web.

## Kesimpulan audit awal

Semua 14 tipe WorkspaceCommand mempunyai handler. Kecocokan nilai dan integrasi belum lengkap. Membuka halaman dalam mode mock tidak menguji penyimpanan ke PostgreSQL. Tidak ada perubahan pada kedua frontend atau logika backend selama audit ini.

## Temuan yang memengaruhi integrasi

1. **Sesi dan transport.** Di kedua cabang, src/lib/demo-api.ts menolak panggilan di luar mode mock. BusinessContext.enter dan OwnerLayout juga membatasi akses. workspaceApi, chatApi, marketApi dan getPriceForecast memakai mock. Login, registrasi, dan pemulihan adalah pratinjau. Tidak ada alur UI yang menukar tautan pemulihan menjadi sesi reset. Memilih peran demo tidak memberi hak reviewer Supabase. Pengecualian HTTP adalah kalkulator di mode biasa dan pemeriksaan akun jika Supabase dikonfigurasi.
2. **Menghapus anggaran.** BusinessForm dan SettingsPage mengubah nilai kosong menjadi null. app/workspace.py bagian profile menolak null jika sebelumnya sudah ada anggaran. Anggaran kosong saat pertama kali membuat usaha didukung. Nilai 0 berbeda dari tanpa batas.
3. **Periode laporan.** ReportsPage menerima kedua tanggal kosong, hanya from, hanya to, atau keduanya. GET B/reports/spending membutuhkan keduanya. Pengujian FastAPI dengan dependensi usaha diganti menghasilkan 422 untuk ketiga variasi pertama. Layar sekarang memfilter workspace.receipts secara lokal sehingga masalah ini muncul saat menggunakan endpoint laporan langsung.
4. **Satuan buah.** Skema kedua frontend menerima stok 0,5 buah. Pemetaan buah ke butir membuat services.whole menolak stok pecahan dengan 422. planner.build juga mengharuskan pembelian buah bulat. Samakan aturan stok, pemakaian, rencana dan penerimaan tanpa membulatkan diam-diam.
5. **Batas input.** Contoh yang lolos Zod kedua cabang dan gagal validasi backend adalah alasan pemakaian 101 karakter, tujuan agen 2.001 karakter dan 101 bahan onboarding. Batas backend masing-masing 100, 2.000 dan 100. Batas Text 100 juga berlaku untuk sejumlah nama, label, ID, kota, pasar dan pemasok. Kolom di UI perlu mengomunikasikan aturan yang disepakati.
6. **Tanggal simulasi.** PlanForm, SuppliersPage dan ReceivingPage memakai nilai awal 25 Desember 2026. planner.build membandingkan jadwal dengan waktu aktual usaha. Draf masa lalu dapat disimpan dengan masalah namun persetujuan terhalang. Penawaran lama tidak dipilih agen. Penerimaan dengan tanggal contoh dapat masuk ke periode yang keliru.
7. **Bentuk data.** Untuk onboarding, gunakan initialKitchenSchema.parse seperti workspaceApi. Properti quantity bahan dipindahkan ke recipe.lines lalu dibuang dari ingredients. Mengirim objek mentah berisiko 422. Nilai portions hanya menghitung pratinjau total di OnboardingPage. Tidak ada penyimpanan jumlah porsi onboarding di kontrak workspace. Filter harga membutuhkan ID usaha di URL backend, sementara getPriceForecast di frontend saat ini hanya menerima filters dan signal. ID usaha mock seperti melati harus diganti dengan UUID hasil API saat integrasi.

## Matriks 32 rute pada masing-masing cabang

Semua jalur API di bawah relatif ke /v1. B berarti /businesses/{business_id}. W berarti GET B/workspace. C berarti POST B/workspace/commands dengan type yang dicantumkan. Kolom API menunjukkan pemetaan yang tersedia, bukan bukti bahwa browser mengirim permintaan. Nomor temuan merujuk ke daftar di atas.

| Rute | Input atau aksi | API dan hasil pemeriksaan |
|---|---|---|
| / | stock, daily, days, reserve, portions, grams, incoming, price, other, shipping, budget | GET /demo/prices dan POST /demo/estimate. Account opsional memakai email dan password melalui Supabase lalu GET /businesses |
| /welcome | Navigasi | Lokal |
| /how-it-works | Navigasi | Lokal |
| /login | email, password | POST /auth/login. Pratinjau, 1 |
| /register | name, email, password, confirmPassword | POST /auth/register. Pratinjau, 1 dan 5 |
| /forgot-password | email lalu password, confirmation | POST /auth/recover dan /auth/reset. Sesi pemulihan diperlukan, 1 |
| /demo | Pilih pemilik atau peninjau dan halaman | Lokal, 1 |
| /onboarding | name, kind, market, city, timezone, budget, pilihan menu atau nama baru, portions, bahan dinamis name, unit, quantity, stock, daily, capacity, shelfDays, lewati dapur | GET /workspace/onboarding-menus dan POST /workspace/businesses dengan profile, kitchen dan Idempotency-Key. Temuan 4, 5, 7 |
| /dashboard | Ringkasan dan navigasi | W |
| /businesses | Buat dan pilih usaha, konfirmasi pergantian | GET dan POST /workspace/businesses. ID aktif disimpan di sesi browser |
| /prices | ingredient, market, scenario, konteks chat | GET B/price-forecast dan GET /market-signals/active berdasarkan ingredient dan city. Temuan 7 |
| /kitchen | name, unit, stock, daily, reserve, minimum, capacity, shelfDays, reason, alerts dari data lama. Cari dan filter | C ingredient, W untuk filter. Satuan lama dilindungi. Temuan 4 dan 5 |
| /kitchen/recipes | name, jumlah per bahan dinamis | C recipe dengan lines dengan ingredientId dan quantity |
| /kitchen/usage | ingredientId, kind usage atau damage, quantity, reason | C movement. Temuan 4 dan 5 |
| /kitchen/history | Pilihan bahan dan jenis mutasi | Filter lokal W.movements |
| /kitchen/orders | label, recipeId, portions, readyAt, status | C order. Server menyalin lines resep. Filter status lokal |
| /kitchen/suppliers | supplier, ingredientId, price, shipping, arrival, validUntil. Bahan dan jumlah pembanding | C quote. Biaya pembanding dihitung lokal. Temuan 6 |
| /ai-agent | question, ingredient dan market dari URL | POST B/agent/chat. Riwayat percakapan pada halaman ini lokal |
| /ai-agent/recommendations | goal, days, scenario, pilihan orderIds | C run. Temuan 5 dan 6 |
| /ai-agent/activity | Daftar proses | W.runs atau GET B/agent/runs |
| /ai-agent/runs/:runId | Pilih ulang pesanan, lanjut dan selesaikan | C continue-run dan finish-run, GET B/agent/runs/{run_id} |
| /shopping | Pilih rencana | W.plans |
| /shopping/new | start, days, supplier, arrival, shipping, jumlah dan harga per bahan | C plan dengan id, version 0, input.lines. Temuan 4 dan 6 |
| /shopping/:planId | Revisi formulir, setuju atau tolak | C plan dan decision dengan id, version, decision. Temuan 6 |
| /receiving | Pilih planId, time, quantity dan price per bahan, shipping | C receipt dengan ID transaksi dan lines. Temuan 4 dan 6 |
| /history | Rencana tertunda dan penerimaan | W.plans dan W.receipts. GET B/history memakai ledger terpisah sehingga tidak mewakili semua draf workspace |
| /reports | from dan to opsional, reset periode | W.receipts atau GET B/reports/spending. Temuan 3 |
| /settings | Ubah profil, anggaran, keluar | C profile, POST /auth/logout. Sesi demo keluar secara lokal. Temuan 1 dan 2 |
| /notifications | Baca satu atau semua | C read-notifications dengan ids |
| /notifications/rules | minimum, enabled per ingredientId | C alert-rule |
| /preview-states | Pilih kondisi layar, coba lagi | Simulasi lokal |
| /market-review | Kota, bahan, status, pilih informasi, periksa bukti, reason, decision | GET /market-signals dan POST /market-signals/review dengan id, version, sourceReviewed, decision, reason. Filter lokal, 1 |

Tambahan feat/tor berupa pilihan panduan, langkah, lanjut, lewati dan tutup. Status panduan menggunakan memori dan localStorage. Tidak ada formulir bisnis baru di tutorial. Rute wildcard hanya menampilkan halaman tidak ditemukan.

## Bukti dan batas pemeriksaan

- Membuka 32 pola rute per cabang di Edge headless melalui Vite dalam mode mock pada salinan git archive. Rute dinamis awalnya menampilkan status tidak ditemukan. Pengujian lanjutan memakai objek rencana dan agen yang dibuat melalui layanan mock di memori.
- Membuka kembali sembilan kondisi per cabang, mencakup tambah bahan, resep, pesanan, pemasok, detail belanja, penerimaan dengan satu baris, dua panel pengaturan dan klarifikasi agen dengan satu pesanan.
- Memeriksa definisi form, transformasi payload, skema Zod, kontrak Pydantic, handler dan validasi terkait. Contoh batas input diuji terpisah. Tidak semua cabang kondisional di-submit di browser. Tidak ada pengiriman akun riil, email pemulihan atau transaksi produksi.
