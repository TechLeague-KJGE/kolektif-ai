import { useState } from 'react'
import { Navigate, useSearchParams } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useBusiness } from '@/features/businesses/BusinessContext'
import { ScreenHeading, Badge, Notice, EmptyState } from '@/components/shared/WorkspaceUi'
import { EditorForm } from '@/components/shared/EditorForm'
import { LinkButton } from '@/components/shared/LinkButton'
import { Button } from '@/components/ui/button'
import { SkipLink } from '@/components/shared/SkipLink'
import { getMarketSignals, saveMarketReview } from '../api/marketApi'
import type { MarketSignal } from '../schemas'
import { cn } from '@/lib/utils'

const statusNames = {
  pending: 'Menunggu',
  verified: 'Terverifikasi',
  rejected: 'Ditolak',
  expired: 'Kedaluwarsa',
}
export function MarketReviewPage() {
  const { session, leave } = useBusiness()
  if (!session) return <Navigate to="/demo" replace />
  if (session.role !== 'reviewer')
    return (
      <main className="mx-auto max-w-xl space-y-5 p-8">
        <ScreenHeading title="Akses ditolak" />
        <Notice danger>
          Antrean informasi pasar hanya untuk peninjau. Pilihan peran pada galeri hanya berlaku
          dalam simulasi.
        </Notice>
        <LinkButton to="/dashboard">Kembali ke Beranda</LinkButton>
      </main>
    )
  return (
    <div className="min-h-screen">
      <SkipLink />
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-stroke bg-surface px-6 py-4">
        <p className="font-brand text-2xl text-action">
          Takita <span className="font-sans text-sm text-muted-ink">/ Ruang peninjau</span>
        </p>
        <div className="flex gap-2">
          <LinkButton to="/demo" variant="ghost">
            Galeri
          </LinkButton>
          <Button variant="secondary" onClick={leave}>
            Keluar simulasi
          </Button>
        </div>
      </header>
      <main id="main-content" className="mx-auto max-w-6xl p-5 sm:p-8">
        <ReviewContent />
      </main>
    </div>
  )
}
function ReviewContent() {
  const client = useQueryClient()
  const query = useQuery({
    queryKey: ['market-signals', 'reviewer'],
    queryFn: ({ signal }) => getMarketSignals(signal),
    retry: false,
  })
  const [params, setParams] = useSearchParams()
  const [status, setStatus] = useState('pending')
  const [ingredient, setIngredient] = useState('')
  const selected = query.data?.find((s) => s.id === params.get('signal'))
  const rows =
    query.data?.filter(
      (s) =>
        (status === 'all' || s.status === status) && (!ingredient || s.ingredient === ingredient),
    ) ?? []
  return (
    <>
      <ScreenHeading
        title="Tinjau informasi pasar"
        description="Periksa bukti, wilayah, dan masa berlaku sebelum mengambil keputusan."
      />
      <div className="mb-5">
        <Notice>
          Data simulasi · seluruh dokumen bersifat fiktif. Verifikasi ini tidak menyatakan fakta
          pasar nyata.
        </Notice>
      </div>
      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        <label className="text-sm font-bold">
          Wilayah
          <select className="takita-select mt-2">
            <option>Karawang</option>
          </select>
        </label>
        <label className="text-sm font-bold">
          Bahan
          <select
            className="takita-select mt-2"
            value={ingredient}
            onChange={(e) => {
              setIngredient(e.target.value)
              setParams({})
            }}
          >
            <option value="">Semua bahan</option>
            <option value="chicken">Ayam ras</option>
            <option value="chili">Cabai merah</option>
          </select>
        </label>
        <label className="text-sm font-bold">
          Status
          <select
            className="takita-select mt-2"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value)
              setParams({})
            }}
          >
            <option value="all">Semua status</option>
            {Object.entries(statusNames).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>
      {query.isPending && <Notice>Memuat antrean informasi…</Notice>}
      {query.isError && (
        <>
          <Notice danger>{query.error.message}</Notice>
          <Button onClick={() => void query.refetch()}>Coba lagi</Button>
        </>
      )}
      <div className="grid items-start gap-5 md:grid-cols-[1fr_1.5fr]">
        <section className={cn('space-y-3', selected && 'hidden md:block')}>
          {rows.map((item) => (
            <button
              key={item.id}
              className={cn(
                'takita-panel w-full text-left',
                item.id === selected?.id && 'ring-2 ring-action',
              )}
              onClick={() => setParams({ signal: item.id })}
            >
              <Badge>{statusNames[item.status]}</Badge>
              <h2 className="my-3 text-lg">{item.title}</h2>
              <p className="text-sm text-muted-ink">
                {item.city} · {item.category}
              </p>
            </button>
          ))}
          {!query.isPending && !query.isError && !rows.length && (
            <EmptyState title="Antrean pada filter ini kosong">
              Ubah status atau bahan untuk melihat informasi lain.
            </EmptyState>
          )}
        </section>
        {selected ? (
          <section className="takita-panel">
            <Button variant="ghost" className="mb-4 md:hidden" onClick={() => setParams({})}>
              ← Kembali ke antrean
            </Button>
            <ReviewDetail
              key={`${selected.id}-${selected.version}`}
              item={selected}
              onSaved={async () => {
                await client.invalidateQueries({ queryKey: ['market-signals'] })
              }}
            />
          </section>
        ) : (
          <div className="hidden md:block">
            <EmptyState title="Pilih informasi untuk ditinjau">
              Rincian sumber dan keputusan tampil di sini.
            </EmptyState>
          </div>
        )}
      </div>
    </>
  )
}
function ReviewDetail({ item, onSaved }: { item: MarketSignal; onSaved: () => Promise<void> }) {
  const [reviewed, setReviewed] = useState(false)
  return (
    <>
      <Badge>
        {statusNames[item.status]} · versi {item.version}
      </Badge>
      <h2 className="my-4 text-xl">{item.title}</h2>
      <p>{item.summary}</p>
      <dl className="my-5 space-y-2 text-sm">
        <div>
          <dt className="text-muted-ink">Kejadian / publikasi</dt>
          <dd>
            {item.eventAt} / {item.publishedAt}
          </dd>
        </div>
        <div>
          <dt className="text-muted-ink">Wilayah / berlaku sampai</dt>
          <dd>
            {item.city} / {item.expiresAt}
          </dd>
        </div>
      </dl>
      <details
        className="mb-5 rounded-control bg-blue-soft p-4"
        onToggle={(e) => {
          if (e.currentTarget.open) setReviewed(true)
        }}
      >
        <summary className="cursor-pointer font-bold">Buka dokumen sumber contoh</summary>
        <h3 className="my-3 text-base">{item.source}</h3>
        <p className="text-sm">{item.evidence}</p>
      </details>
      {item.status === 'pending' ? (
        <EditorForm
          fields={[
            { name: 'reason', label: 'Alasan keputusan', type: 'textarea' },
            {
              name: 'decision',
              label: 'Keputusan',
              type: 'select',
              value: 'rejected',
              options: [
                { value: 'rejected', label: 'Tolak informasi' },
                { value: 'verified', label: 'Verifikasi informasi' },
              ],
            },
          ]}
          submitLabel="Simpan keputusan peninjau"
          onSave={async (v) => {
            await saveMarketReview({
              id: item.id,
              version: item.version,
              decision: v.decision as 'verified' | 'rejected',
              reason: v.reason,
              sourceReviewed: reviewed,
            })
            await onSaved()
          }}
        />
      ) : (
        <Notice>
          {item.reason} {item.reviewer && `${item.reviewer} · ${item.decidedAt?.replace('T', ' ')}`}
        </Notice>
      )}
    </>
  )
}
