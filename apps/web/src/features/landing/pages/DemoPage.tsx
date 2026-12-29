import { useNavigate } from 'react-router-dom'
import { useBusiness } from '@/features/businesses/BusinessContext'
import { ScreenHeading, Badge, Notice } from '@/components/shared/WorkspaceUi'
import { Button } from '@/components/ui/button'
import { LinkButton } from '@/components/shared/LinkButton'
import { isMockMode } from '@/lib/demo-api'
import taki from '@/assets/takita/mascot/taki-sapa.png'

const screens = [
  ['Beranda', '/dashboard'],
  ['Harga & prediksi', '/prices'],
  ['Bahan & stok', '/kitchen'],
  ['Resep', '/kitchen/recipes'],
  ['Pemakaian', '/kitchen/usage'],
  ['Riwayat stok', '/kitchen/history'],
  ['Pesanan pelanggan', '/kitchen/orders'],
  ['Pemasok', '/kitchen/suppliers'],
  ['Tanya Taki', '/ai-agent'],
  ['Rekomendasi', '/ai-agent/recommendations'],
  ['Aktivitas agen', '/ai-agent/activity'],
  ['Rencana belanja', '/shopping'],
  ['Rencana manual', '/shopping/new'],
  ['Barang datang', '/receiving'],
  ['Catatan belanja', '/history'],
  ['Laporan', '/reports'],
  ['Pengaturan', '/settings'],
  ['Notifikasi', '/notifications'],
  ['Batas minimum', '/notifications/rules'],
  ['Pilihan usaha', '/businesses'],
  ['Kondisi layar', '/preview-states'],
]
export function DemoPage() {
  const { enter } = useBusiness()
  const navigate = useNavigate()
  function open(to: string, role: 'owner' | 'reviewer' = 'owner') {
    enter(role)
    navigate(to)
  }
  return (
    <main className="mx-auto max-w-6xl p-5 sm:p-10">
      <ScreenHeading
        title="Yuk, coba seluruh Takita"
        description="Ruang latihan frontend. Semua data fiktif dan tidak mengirim pesanan ke pemasok."
        action={
          <LinkButton to="/welcome" variant="secondary">
            Halaman awal
          </LinkButton>
        }
      />
      <div className="mb-7 grid items-center gap-5 rounded-banner bg-brand-panel p-6 md:grid-cols-[1fr_200px]">
        <div>
          <Badge>Mode FE · Data contoh</Badge>
          <h2 className="mt-4 text-2xl">Dari dapur sampai barang datang.</h2>
          <p className="my-4 max-w-2xl text-muted-ink">
            Mulai dari Beranda → Tanya Taki → buat rekomendasi → tinjau dan setujui rencana → catat
            barang datang → lihat laporan. Pilih usaha kedua untuk memeriksa pemisahan data.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button disabled={!isMockMode} onClick={() => open('/dashboard')}>
              Buka usaha contoh
            </Button>
            <LinkButton to="/onboarding" variant="secondary">
              Coba usaha baru
            </LinkButton>
            <Button
              disabled={!isMockMode}
              variant="secondary"
              onClick={() => open('/market-review', 'reviewer')}
            >
              Coba sebagai peninjau
            </Button>
          </div>
        </div>
        <img src={taki} alt="" className="mx-auto hidden w-48 md:block" />
      </div>
      {!isMockMode && (
        <Notice>
          Jalankan npm run dev:mock dari apps/web untuk mengaktifkan simulasi operasional.
        </Notice>
      )}
      <Notice>
        Tanggal latihan: 25 Desember 2026. Perubahan bertahan selama aplikasi terbuka; muat ulang
        tab mengembalikan data awal. Masuk/Daftar dan pemulihan akun merupakan pratinjau tanpa sesi
        asli.
      </Notice>
      <h2 className="my-6 text-xl">Peta tampilan</h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {screens.map(([label, to], i) => (
          <Button
            key={to}
            variant="secondary"
            disabled={!isMockMode}
            className="justify-start bg-surface text-left"
            onClick={() => open(to)}
          >
            <span className="text-xs text-muted-ink">{String(i + 1).padStart(2, '0')}</span>
            {label}
          </Button>
        ))}
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        <LinkButton to="/login" variant="ghost">
          Masuk
        </LinkButton>
        <LinkButton to="/register" variant="ghost">
          Daftar
        </LinkButton>
        <LinkButton to="/forgot-password" variant="ghost">
          Pemulihan akun
        </LinkButton>
        <LinkButton to="/" variant="ghost">
          Kalkulator starter
        </LinkButton>
      </div>
    </main>
  )
}
