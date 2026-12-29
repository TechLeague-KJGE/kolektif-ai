# Panduan interaktif Takita

## Perilaku

- Sesi pemilik pertama pada browser ini menampilkan panduan ketika sebuah halaman pertama kali dibuka. Langkah otomatis hanya mengambil bagian yang tersedia pada halaman tersebut.
- Menutup atau menyelesaikan panduan menandai halaman sebagai pernah dilihat. Pindah usaha tidak mengulang halaman yang sama.
- Setelah keluar dan masuk lagi, seluruh panduan dibuka manual melalui tombol **Panduan** di header, termasuk halaman yang belum dikunjungi pada sesi pertama.
- Popup memiliki menu fitur, seluruh penjelasan langkah, tombol **Tunjukkan bagian ini**, dan tombol mulai. Memilih topik hanya mengganti bacaan; tombol mulai membuka halaman tujuan bila diperlukan.
- Sorotan tidak mengklik tombol, mengirim formulir, atau menjalankan transaksi. Tutup panduan untuk mencoba fitur. Escape dan tombol tutup mengembalikan fokus ke pemicu.
- Halaman yang masih memuat atau gagal tidak membuka panduan otomatis. Bagian yang tidak tersedia pada tur manual dijelaskan dan langkah berikutnya tetap dapat dibuka.

## Batas integrasi saat ini

Login/daftar dan ruang pemilik pada frontend ini masih memakai sesi simulasi. `BusinessContext.enter` memulai preferensi tutorial dengan identitas sesi contoh. Penanda `takita:tutorial:seen:<userId>` di localStorage hanya berisi `1`; tidak menyimpan profil, token, ataupun data usaha. Seluruh usaha contoh berbagi pengguna `demo-owner`.

“Pertama” saat ini berarti pertama kali pengguna dikenali di browser tersebut. Akun lama yang belum pernah dikenali browser tidak dapat dibedakan dari akun baru. Menghapus penyimpanan atau memakai perangkat lain akan membuatnya dianggap baru. Bila penyimpanan ditolak, panduan tersedia manual.

Saat login asli diintegrasikan, gunakan ID pengguna dan status kunjungan pertama yang otoritatif dari integrasi autentikasi untuk mengisi `TutorialSession.automatic`. Inisialisasi sekali setelah login berhasil, bukan saat token diperbarui atau usaha diganti. Status lintas perangkat membutuhkan kontrak penyimpanan bersama yang disepakati tim. Implementasi ini tidak menambah API atau mengubah kontrak BE.

## Mencoba

1. Jalankan `npm run dev:mock`, buka `/demo`, lalu **Buka usaha contoh** pada browser yang belum mempunyai penanda tutorial.
2. Selesaikan/tutup panduan Beranda. Buka Stok dapur: panduan hanya membahas stok. Kembali ke Beranda: panduan tidak berulang.
3. Keluar lewat Pengaturan lalu buka usaha contoh lagi: panduan otomatis tidak muncul.
4. Tekan **Panduan**, pilih Harga bahan atau fitur lain, lalu pilih langkah secara langsung. Coba Escape, Tab/Shift+Tab, desktop dan ponsel.
5. Untuk mengulang skenario pengguna baru dalam latihan, hapus hanya key `takita:tutorial:seen:demo-owner` melalui DevTools, muat ulang aplikasi, dan masuk lagi lewat `/demo`.

Definisi materi: `src/features/tutorial/guides.ts`. Target sorotan dicari hanya di `#main-content`; gunakan penanda `data-tour` stabil untuk bagian khusus. Pemeriksaan perilaku ada di folder fitur tutorial.
