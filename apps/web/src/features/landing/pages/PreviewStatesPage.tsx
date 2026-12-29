import { useState } from 'react'
import { ScreenHeading, Notice, EmptyState } from '@/components/shared/WorkspaceUi'
import { Button } from '@/components/ui/button'
import { LinkButton } from '@/components/shared/LinkButton'

export function PreviewStatesPage() {
  const [state, setState] = useState('loading')
  return (
    <>
      <ScreenHeading
        title="Galeri kondisi layar"
        description="Skenario tampilan untuk review frontend. Tidak melakukan transaksi."
      />
      <label className="mb-6 block max-w-sm text-sm font-bold">
        Kondisi latihan
        <select
          className="takita-select mt-2"
          value={state}
          onChange={(e) => setState(e.target.value)}
        >
          {[
            ['loading', 'Sedang memuat'],
            ['empty', 'Data kosong'],
            ['failure', 'Gagal memuat'],
            ['denied', '403 · Akses ditolak'],
            ['expired', '401 · Sesi habis'],
            ['conflict', '409 · Versi berubah'],
            ['limited', '429 · Batas layanan'],
            ['success', 'Berhasil'],
          ].map(([value, label]) => (
            <option value={value} key={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <section className="takita-panel space-y-5">
        {state === 'loading' && (
          <>
            <div role="status" aria-busy="true">
              Memuat data usaha…
              <div className="mt-5 h-40 rounded-control bg-blue-soft motion-safe:animate-pulse" />
            </div>
            <Button onClick={() => setState('success')}>Tampilkan hasil contoh</Button>
          </>
        )}
        {state === 'empty' && (
          <EmptyState
            title="Belum ada bahan yang dicatat"
            action={<LinkButton to="/kitchen">Tambah bahan pertama</LinkButton>}
          >
            Kamu tetap bisa melihat harga lokal.
          </EmptyState>
        )}
        {state === 'failure' && (
          <>
            <Notice danger>Data belum bisa dimuat. Periksa koneksi lalu coba lagi.</Notice>
            <Button onClick={() => setState('success')}>Coba lagi dalam simulasi</Button>
          </>
        )}
        {state === 'denied' && (
          <>
            <Notice danger>Akses ditolak. Data usaha tidak ditampilkan.</Notice>
            <LinkButton to="/businesses">Pilih usaha yang diizinkan</LinkButton>
          </>
        )}
        {state === 'expired' && (
          <>
            <Notice>
              Sesi berakhir. Masuk kembali, lalu periksa hasil transaksi terakhir sebelum mengulang.
            </Notice>
            <LinkButton to="/login">Masuk kembali</LinkButton>
          </>
        )}
        {state === 'conflict' && (
          <>
            <Notice danger>
              Versi draf berubah. Muat versi terbaru dan periksa perbedaannya sebelum memutuskan.
            </Notice>
            <LinkButton to="/shopping">Buka daftar rencana terbaru</LinkButton>
          </>
        )}
        {state === 'limited' && (
          <>
            <Notice>
              Layanan sedang membatasi permintaan. Gunakan data yang masih tersedia; tugas tidak
              diulang otomatis.
            </Notice>
            <LinkButton to="/shopping/new">Buka formulir manual</LinkButton>
          </>
        )}
        {state === 'success' && (
          <>
            <Notice>Data contoh berhasil dimuat.</Notice>
            <LinkButton to="/dashboard">Buka Beranda</LinkButton>
          </>
        )}
      </section>
      <div className="mt-5 flex flex-wrap gap-3">
        <LinkButton to="/prices" variant="secondary">
          Uji data harga lama / kurang
        </LinkButton>
        <LinkButton to="/ai-agent/recommendations" variant="secondary">
          Uji klarifikasi / gangguan Taki
        </LinkButton>
      </div>
    </>
  )
}
