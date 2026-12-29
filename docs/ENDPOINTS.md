# Kontrak Takita

[Integrasi Frontend dan feat/tor, akun, workspace, peninjauan pasar dan contoh fetch](FRONTEND-API.md)

Awali jalur relatif dengan `/v1/businesses/{business_id}`. Tetap gunakan jalur lengkap yang diawali /v1. Gunakan ID hasil permintaan sebelumnya. Skema permintaan tersedia di openapi.json.

| ID | Operasi | Masukan | Hasil |
|---|---|---|---|
| A1 | GET /v1/me | Sesi aktif | Profil, email, daftar usaha, onboarding_step, usaha terakhir dari pilihan lokal |
| A2 | POST /v1/businesses | name, business_type, city | 201 id, timezone, reference_market_id, langkah 2 |
| A3 | PATCH /profile | nickname, name, business_type, city | Profil gabungan terbaru. Perbarui acuan harga bila kota berubah |
| M1 | GET /v1/recipe-templates | Tanpa parameter | Menu, portions dan items berisi nama, satuan dan takaran awal |
| M2 | GET /recipes | Tanpa parameter | Daftar id, name, portions |
| M3 | POST /recipes | name, template_id?, portions, items | 201 resep dan id bahan yang dibuat dari templat |
| M4 | GET /recipes/{id} | ID resep | version, portions, items berikut total per bahan |
| M5 | PUT /recipes/{id} | version, name, portions, items | Resep terbaru. Ganti komposisi secara atomik |
| I1 | GET /ingredients | days=3, id? untuk satu bahan | Saldo, unit, daily_use, minimum_qty, days_left, shortage, status, version, low_count |
| I2 | POST /ingredients | name, unit, initial_qty, daily_use | 201 bahan dan saldo awal. Dari resep, izinkan nilai awal nol |
| I3 | PUT /inventory/opening | items berisi ingredient_id, current_qty, daily_use, version | Semua saldo awal dan langkah 5. Setelah selesai gunakan I4 |
| I4 | PATCH /ingredients/{id} | version, current_qty, daily_use, minimum_qty | Saldo dan status baru. Simpan delta terhadap saldo terkunci |
| B1 | GET /budget | at? tanggal lokal | weekly_limit_rp, week_start, reminder_pct, spent_rp, available_rp, period |
| B2 | PUT /budget | weekly_limit_rp (null untuk menonaktifkan), week_start, reminder_pct? | Pengaturan aktif dan progres selesai bila langkah 5 |
| D1 | GET /dashboard | days=3 | Sapaan, anggaran, estimasi, low_count, ringkasan stok, saran, unread_count dan bahan grafik |
| H1 | GET /prices | date? | Harga lokal, unit, tanggal, sumber, delta_rp, delta_pct per bahan |
| H2 | GET /prices/{ingredient_id}/trend | as_of? | Riwayat harian, tujuh titik prediksi, updated_at dan status ketersediaan |
| P1 | POST /plans/preview | start_date, days=3 | Kebutuhan, subtotal, total, sisa, persentase dan preview_token. Tanpa penulisan |
| P2 | POST /plans | preview_token | 201 plan_id, status saved. Hitung ulang bila masukan berubah dan minta tinjauan ulang |
| P3 | GET /plans/{id} | ID rencana | Snapshot bahan, harga acuan, jumlah, biaya, status, version, purchase_id jika selesai |
| P4 | POST /plans/{id}/purchases | version, items berisi plan_item_id, qty, unit_price_rp | 201 purchase_id, total_rp, perubahan stok, status completed |
| P5 | GET /purchases/{id} | ID pembelian | Bukti transaksi, total dan stok sebelum/sesudah per bahan |
| R1 | GET /history | from?, to?, cursor? | spent_rp, completed_count, pending_rp, pending_count, last_purchase, baris status beserta ID tujuan |
| R2 | GET /reports/spending | from?, to? | Total, jumlah, rata-rata, transaksi terbesar dan tanggal, kategori, persentase, saran |
| T1 | GET /conversations | cursor? | Obrolan terakhir dan waktu. Pertanyaan contoh dapat disimpan lokal |
| T2 | POST /conversations | message, context? berisi ingredient_id atau plan_id | 201 conversation_id, pesan awal dan status balasan |
| T3 | GET /conversations/{id}/messages | cursor? | Pesan, waktu, status, kartu dan aksi. Baca ulang saat jawaban pending |
| T4 | POST /conversations/{id}/messages | message, context? | 202 message_id, status pending. Gunakan T3 sampai selesai atau gagal |
| N1 | GET /notifications | cursor? | Pesan, jenis, target, created_at, read_at dan unread_count |
| N2 | PATCH /notifications/{id} | read=true saat dibuka | read_at dan unread_count terbaru |

Rute lama tetap tersedia untuk GET /health, GET /v1/demo/prices, POST /v1/demo/estimate dan GET /v1/businesses. Tiga pertama publik. GET /v1/businesses membutuhkan sesi. A1 memuat onboarding_step di setiap usaha. Klien menyimpan pilihan terakhir secara lokal.
