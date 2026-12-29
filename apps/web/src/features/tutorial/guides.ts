export type TutorialStep = { title: string; description: string; target: string }
export type TutorialGuide = {
  path: string
  title: string
  group: string
  description: string
  steps: TutorialStep[]
}

const step = (target: string, title: string, description: string): TutorialStep => ({
  target,
  title,
  description,
})
const heading = (description: string) => step('h1', 'Kenali halaman ini', description)

// Selector selalu dicari hanya di dalam main halaman aktif.
export const guides: TutorialGuide[] = [
  {
    path: '/dashboard',
    title: 'Beranda',
    group: 'Mulai di sini',
    description: 'Lihat kondisi usaha sebelum mulai beraktivitas.',
    steps: [
      step(
        '[data-tour="dashboard-welcome"]',
        'Selamat datang di Takita!',
        'Beranda merangkum kondisi warungmu. Panduan ini hanya membahas halaman yang sedang dibuka. Tekan Lanjut, atau Tutup untuk menjelajah sendiri.',
      ),
      step(
        '[data-tour="dashboard-metrics"]',
        'Baca ringkasan usaha',
        'Periksa dana tersedia, estimasi rencana, dan stok yang perlu perhatian. Klik kartunya setelah panduan ditutup untuk membuka rincian. Estimasi belum menjadi pengeluaran aktual.',
      ),
      step(
        '[data-tour="dashboard-prices"]',
        'Pantau tren harga',
        'Lihat pergerakan harga beserta pasar dan tanggalnya. Semua harga membuka halaman Harga bahan untuk memeriksa lebih jauh.',
      ),
      step(
        '[data-tour="dashboard-stock"]',
        'Cek bahan yang tersedia',
        'Periksa jumlah dan status bahan. Pilih Perbarui stok untuk mencatat kondisi dapur. Kamu bisa membuka panduan lagi lewat tombol Panduan di header.',
      ),
    ],
  },
  {
    path: '/prices',
    title: 'Harga bahan',
    group: 'Mulai di sini',
    description: 'Pahami harga pasar, prediksi, dan sumbernya.',
    steps: [
      step(
        '[aria-label="Bahan harga"]',
        'Pilih bahan yang ingin dicek',
        'Ganti bahan di sini. Grafik dan ringkasannya mengikuti bahan terpilih. Selalu cocokkan pasar, tanggal, dan satuan sebelum membandingkan harga.',
      ),
      step(
        '[data-tour="price-chart"]',
        'Baca riwayat dan prediksi',
        'Garis penuh menunjukkan riwayat; garis putus-putus menunjukkan prediksi jika tersedia. Prediksi bukan harga pasti. Bila datanya belum layak, baca alasan yang ditampilkan.',
      ),
      step(
        '[data-tour="price-list"]',
        'Bandingkan bahan lain',
        'Pilih salah satu bahan pada daftar untuk memperbarui grafik. Buka Pasar & kondisi simulasi untuk memilih pasar di mode contoh.',
      ),
    ],
  },
  {
    path: '/kitchen',
    title: 'Stok dapur',
    group: 'Kelola dapur',
    description: 'Catat bahan, periksa persediaan, dan perbarui stok.',
    steps: [
      step(
        '[data-tour="stock-add"]',
        'Mulai dari bahan dapurmu',
        'Tekan Tambah bahan setelah panduan ditutup. Isi nama, satuan, stok awal, pemakaian harian, serta batas dan kapasitas penyimpanan, lalu Simpan bahan.',
      ),
      step(
        '[data-tour="stock-filter"]',
        'Temukan bahan dengan cepat',
        'Buka Cari & saring bahan untuk mencari nama atau menampilkan bahan menipis dan habis saja.',
      ),
      step(
        '[data-tour="stock-list"]',
        'Baca dan perbarui persediaan',
        'Periksa stok, pemakaian harian, perkiraan cukup untuk, dan status. Pilih Ubah untuk mencatat hasil cek fisik beserta alasannya. Dapur kosong? Tambahkan bahan pertama.',
      ),
      step(
        'nav[aria-label="Bagian halaman"]',
        'Pilih pekerjaan dapur berikutnya',
        'Menu ini membuka resep, pemakaian, pesanan pelanggan, pemasok, dan riwayat stok. Masing-masing punya panduan sendiri saat kamu membukanya.',
      ),
    ],
  },
  {
    path: '/kitchen/recipes',
    title: 'Menu dan resep',
    group: 'Kelola dapur',
    description: 'Simpan takaran bahan untuk setiap menu jualan.',
    steps: [
      heading(
        'Resep menghubungkan menu dengan kebutuhan bahan per porsi. Menyimpan resep tidak mengurangi stok.',
      ),
      step(
        '[data-tour="page-action"]',
        'Tambah resep',
        'Buka Tambah resep, isi nama menu, pilih bahan yang sudah tercatat, dan isi takaran per porsi. Periksa satuan sebelum menyimpan.',
      ),
    ],
  },
  {
    path: '/kitchen/usage',
    title: 'Pemakaian & kerusakan',
    group: 'Kelola dapur',
    description: 'Catat bahan yang benar-benar keluar dari dapur.',
    steps: [
      heading(
        'Gunakan halaman ini untuk bahan yang dipakai memasak atau rusak. Catat jumlah sebenarnya agar saldo tetap sesuai.',
      ),
      step(
        'form',
        'Isi jumlah dan alasan',
        'Pilih bahan, jenis pemakaian, dan jumlah sesuai satuan. Periksa sisa stok sebelum Simpan. Jumlah keluar tidak boleh melebihi stok tersedia.',
      ),
    ],
  },
  {
    path: '/kitchen/history',
    title: 'Riwayat stok',
    group: 'Kelola dapur',
    description: 'Telusuri perubahan jumlah bahan.',
    steps: [
      heading(
        'Riwayat mencatat stok awal, koreksi, pemakaian, kerusakan, dan penerimaan. Ini adalah catatan jumlah bahan, bukan laporan pengeluaran.',
      ),
      step(
        'section',
        'Saring dan periksa catatan',
        'Pilih bahan dan jenis perubahan, lalu cocokkan tanggal, jumlah masuk atau keluar, dan saldo sesudahnya. Jika belum ada catatan, mulai dengan menambahkan bahan atau mencatat pemakaian.',
      ),
    ],
  },
  {
    path: '/kitchen/orders',
    title: 'Pesanan pelanggan',
    group: 'Kelola dapur',
    description: 'Catat porsi tambahan dan waktu pesanan harus siap.',
    steps: [
      heading(
        'Pesanan pelanggan adalah kebutuhan produksi. Pesanan aktif dapat diperhitungkan dalam rekomendasi belanja; pencatatannya tidak otomatis memotong stok.',
      ),
      step(
        '[data-tour="page-action"]',
        'Tambah pesanan',
        'Pilih resep, jumlah porsi, dan jadwal siap. Simpan lalu gunakan Hitung rencana untuk meneruskan pesanan yang sama ke Taki.',
      ),
    ],
  },
  {
    path: '/kitchen/suppliers',
    title: 'Pemasok',
    group: 'Kelola dapur',
    description: 'Bandingkan tawaran, ongkir, dan waktu tiba.',
    steps: [
      heading(
        'Penawaran pemasok membantu memeriksa biaya dan jadwal belanja. Memilih penawaran tidak mengirim pesanan kepada pemasok.',
      ),
      step(
        '[data-tour="page-action"]',
        'Catat penawaran',
        'Isi pemasok, bahan, harga, ongkir, dan perkiraan tiba. Bandingkan jumlah yang sama dan pastikan kiriman tiba sebelum bahan dibutuhkan.',
      ),
    ],
  },
  {
    path: '/ai-agent',
    title: 'Tanya Taki',
    group: 'Rencanakan belanja',
    description: 'Tanyakan stok, harga, dan kebutuhan belanja.',
    steps: [
      step(
        '[data-tour="chat-suggestions"]',
        'Mulai dari contoh pertanyaan',
        'Pilih topik stok, harga, atau anggaran untuk mengisi kotak pertanyaan. Teksnya masih bisa kamu ubah sebelum dikirim.',
      ),
      step(
        'form',
        'Tulis kebutuhanmu',
        'Tulis pertanyaan dengan bahasa sehari-hari. Tekan tombol Kirim atau Enter; Shift+Enter membuat baris baru. Periksa nama usaha agar konteksnya sesuai.',
      ),
      step(
        'a[href="/ai-agent/recommendations"]',
        'Butuh rencana belanja?',
        'Buka Buat rekomendasi belanja untuk menentukan periode dan pesanan. Hasil Taki perlu ditinjau sebelum kamu memutuskan membeli.',
      ),
    ],
  },
  {
    path: '/ai-agent/recommendations',
    title: 'Rekomendasi Taki',
    group: 'Rencanakan belanja',
    description: 'Minta perhitungan untuk kebutuhan usahamu.',
    steps: [
      heading(
        'Tentukan tujuan dan periode belanja. Taki memakai data dapur dan pesanan terpilih untuk memeriksa kebutuhan.',
      ),
      step(
        'form',
        'Periksa isian sebelum menjalankan',
        'Isi tujuan, periode, dan pesanan yang relevan, lalu jalankan Taki sekali. Jika diminta klarifikasi, jawab pertanyaan pada proses yang sama. Mode contoh menjalankan simulasi.',
      ),
    ],
  },
  {
    path: '/ai-agent/activity',
    title: 'Aktivitas Taki',
    group: 'Rencanakan belanja',
    description: 'Buka kembali proses dan hasil sebelumnya.',
    steps: [
      heading(
        'Temukan tugas yang pernah dijalankan untuk usaha aktif. Buka tugas yang sama untuk melanjutkan pertanyaan atau melihat hasil tanpa membuat permintaan baru.',
      ),
      step(
        'nav[aria-label="Bagian halaman"]',
        'Pindah bagian Taki',
        'Gunakan menu ini untuk kembali ke obrolan atau membuat rekomendasi baru. Membuka aktivitas tidak menjalankan agen lagi.',
      ),
    ],
  },
  {
    path: '/shopping',
    title: 'Rencana belanja',
    group: 'Rencanakan belanja',
    description: 'Tinjau draf sebelum mengambil keputusan.',
    steps: [
      heading(
        'Daftar ini berisi rencana beserta status dan versinya. Buka rincian untuk memeriksa bahan, biaya, dan waktu tiba sebelum menyetujui.',
      ),
      step(
        '[data-tour="page-action"]',
        'Buat rencana secara manual',
        'Pilih Buat manual untuk mengisi kebutuhan sendiri. Kamu juga bisa memilih Buat dengan Taki. Persetujuan rencana belum menambah stok; catat penerimaan setelah barang tiba.',
      ),
    ],
  },
  {
    path: '/shopping/new',
    title: 'Rencana manual',
    group: 'Rencanakan belanja',
    description: 'Susun draf pembelian dengan isian sendiri.',
    steps: [
      heading(
        'Gunakan rencana manual untuk menentukan bahan, periode, dan penawaran yang akan dipakai.',
      ),
      step(
        'form',
        'Lengkapi rincian pembelian',
        'Isi jumlah, pemasok, jadwal, harga, dan ongkir. Periksa total dan anggaran sebelum menyimpan draf. Draf tetap perlu ditinjau dan diputuskan olehmu.',
      ),
    ],
  },
  {
    path: '/receiving',
    title: 'Barang datang',
    group: 'Rencanakan belanja',
    description: 'Catat kiriman aktual agar stok diperbarui.',
    steps: [
      heading(
        'Pilih kiriman dari rencana yang sudah disetujui. Jika belum ada, setujui rencana yang sesuai terlebih dahulu. Catat hanya barang yang benar-benar tiba.',
      ),
      step(
        'form',
        'Periksa penerimaan',
        'Isi jumlah kali ini, harga, dan ongkir aktual. Kiriman boleh diterima sebagian. Setelah penyimpanan dikonfirmasi, stok diperbarui. Jika hasil penyimpanan belum jelas, periksa catatan sebelum mencoba lagi.',
      ),
    ],
  },
  {
    path: '/history',
    title: 'Riwayat belanja',
    group: 'Pantau usaha',
    description: 'Baca catatan belanja yang sudah diterima.',
    steps: [
      heading('Riwayat memuat transaksi aktual dari penerimaan barang, bukan estimasi pada draf.'),
      step(
        '[role="region"]',
        'Periksa transaksi',
        'Cocokkan tanggal, bahan, pemasok, dan total biaya. Buka rincian untuk menelusuri penerimaan. Gunakan laporan untuk melihat ringkasan periode.',
      ),
    ],
  },
  {
    path: '/reports',
    title: 'Laporan belanja',
    group: 'Pantau usaha',
    description: 'Lihat pengeluaran dan perbandingan harga.',
    steps: [
      heading(
        'Laporan merangkum biaya barang yang sudah diterima. Jika tersedia, harga pembanding memakai pasar dan tanggal penerimaan yang sesuai.',
      ),
      step(
        'details > summary',
        'Pilih periode laporan',
        'Buka penyaring tanggal, isi rentang yang ingin diperiksa, lalu terapkan. Gunakan semua tanggal untuk kembali melihat seluruh catatan.',
      ),
    ],
  },
  {
    path: '/settings',
    title: 'Pengaturan',
    group: 'Pantau usaha',
    description: 'Kelola profil, anggaran, dan pengingat.',
    steps: [
      heading(
        'Pengaturan menyatukan profil usaha dan akses ke anggaran, stok, serta notifikasi. Periksa usaha aktif sebelum mengubah data.',
      ),
      step(
        'a[href="/settings?panel=budget"]',
        'Atur anggaran mingguan',
        'Buka Anggaran mingguan, isi batas yang sesuai, lalu simpan. Perubahan anggaran dapat membuat rencana belanja perlu diperiksa ulang.',
      ),
      step(
        'a[href="/notifications/rules"]',
        'Sesuaikan pengingat',
        'Atur batas minimum setiap bahan dan aktifkan pengingat yang diperlukan. Batas minimum pengingat berbeda dari cadangan belanja.',
      ),
    ],
  },
  {
    path: '/notifications',
    title: 'Notifikasi',
    group: 'Pantau usaha',
    description: 'Tindak lanjuti hal yang perlu diperhatikan.',
    steps: [
      heading(
        'Baca penyebab peringatan dan buka halaman terkait untuk menindaklanjutinya. Membaca notifikasi tidak otomatis menyelesaikan masalah stok atau rencana.',
      ),
      step(
        '[data-tour="page-action"]',
        'Atur pengingat',
        'Buka pengaturan batas untuk menentukan bahan dan ambang stok yang perlu dipantau.',
      ),
    ],
  },
  {
    path: '/notifications/rules',
    title: 'Batas & pengingat',
    group: 'Pantau usaha',
    description: 'Tentukan kapan bahan perlu diperiksa.',
    steps: [
      heading(
        'Tetapkan batas minimum sesuai satuan bahan. Pengingat membantu memantau stok, sedangkan cadangan belanja digunakan dalam hitungan kebutuhan.',
      ),
      step(
        'form',
        'Simpan aturan bahan',
        'Isi ambang stok, pilih status pengingat, lalu simpan. Periksa hasil penyimpanan sebelum meninggalkan halaman.',
      ),
    ],
  },
  {
    path: '/businesses',
    title: 'Pilihan usaha',
    group: 'Pantau usaha',
    description: 'Pilih usaha yang sedang kamu kelola.',
    steps: [
      heading(
        'Pilih usaha yang ingin dibuka. Stok, pesanan, rencana, dan laporan mengikuti usaha aktif. Selesaikan isian sebelum berpindah usaha.',
      ),
    ],
  },
]

export function getGuide(path: string): TutorialGuide | undefined {
  const exact = guides.find((guide) => guide.path === path)
  if (exact) return exact
  if (/^\/shopping\/[^/]+$/.test(path))
    return {
      path,
      title: 'Rincian rencana',
      group: 'Rencanakan belanja',
      description: 'Periksa rincian dan tentukan keputusanmu.',
      steps: [
        heading(
          'Cocokkan versi, jumlah, biaya, pemasok, dan waktu tiba. Gunakan Revisi bila perlu. Setujui atau tolak hanya setelah kamu memeriksa rinciannya.',
        ),
        step(
          '[role="region"]',
          'Periksa bahan yang dibeli',
          'Baca jumlah dan subtotal tiap bahan. Persetujuan tidak menambah stok. Setelah barang benar-benar tiba, lanjutkan ke pencatatan penerimaan.',
        ),
      ],
    }
  if (/^\/ai-agent\/runs\/[^/]+$/.test(path))
    return {
      path,
      title: 'Proses Taki',
      group: 'Rencanakan belanja',
      description: 'Ikuti pemeriksaan dan baca hasilnya.',
      steps: [
        heading(
          'Halaman ini mengikuti satu proses Taki. Jawab klarifikasi jika ada, tunggu status aktual, lalu bandingkan hasil yang tersedia.',
        ),
        step(
          'section',
          'Tinjau status proses',
          'Jika ada kendala, baca alasan dan periksa status proses yang sama. Hasil yang layak dapat dilanjutkan ke draf untuk keputusanmu.',
        ),
      ],
    }
}
