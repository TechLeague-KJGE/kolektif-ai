import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  WorkspaceView,
  ScreenHeading,
  Metric,
  EmptyState,
  Notice,
} from '@/components/shared/WorkspaceUi'
import { EditorForm } from '@/components/shared/EditorForm'
import { LinkButton } from '@/components/shared/LinkButton'
import { Button } from '@/components/ui/button'
import type { Workspace } from '@/features/businesses/schemas'
import { formatCurrency } from '@/lib/format'
import { TakiTip } from '@/components/shared/TakiTip'

export function ReportsPage() {
  return <WorkspaceView>{(data) => <ReportsContent data={data} />}</WorkspaceView>
}
function ReportsContent({ data }: { data: Workspace }) {
  const [params] = useSearchParams()
  const [range, setRange] = useState({ from: '', to: '' })
  const rows = data.receipts.filter(
    (r) =>
      (!range.from || r.time.slice(0, 10) >= range.from) &&
      (!range.to || r.time.slice(0, 10) <= range.to),
  )
  const total = rows.reduce((sum, r) => sum + r.total, 0)
  const shipping = rows.reduce((sum, r) => sum + r.shipping, 0)
  const costs = new Map<string, number>()
  rows.forEach((r) =>
    r.lines.forEach((l) =>
      costs.set(l.name, (costs.get(l.name) ?? 0) + Math.ceil(l.quantity * l.price)),
    ),
  )
  return (
    <>
      <ScreenHeading
        title="Laporan belanja"
        description="Biaya bahan yang benar-benar diterima, termasuk kiriman sebagian."
        action={<LinkButton to="/history">Kembali ke riwayat</LinkButton>}
      />
      <details className="mb-5">
        <summary className="cursor-pointer py-2 text-sm font-bold text-link">
          Atur periode laporan
        </summary>
        <section className="takita-panel mt-3">
          <EditorForm
            key={`${range.from}-${range.to}`}
            fields={[
              {
                name: 'from',
                label: 'Dari tanggal',
                type: 'date',
                optional: true,
                value: range.from,
              },
              {
                name: 'to',
                label: 'Sampai tanggal',
                type: 'date',
                optional: true,
                value: range.to,
              },
            ]}
            submitLabel="Terapkan periode"
            successMessage="Periode laporan diperbarui."
            onSave={async (v) => {
              if (v.from && v.to && v.from > v.to)
                throw new Error('Tanggal akhir harus sama atau setelah tanggal awal.')
              setRange({ from: v.from, to: v.to })
            }}
          />
          <Button variant="ghost" className="mt-2" onClick={() => setRange({ from: '', to: '' })}>
            Semua tanggal
          </Button>
        </section>
      </details>
      <p className="mb-4 text-sm text-muted-ink">
        Periode: {range.from || 'awal catatan'} — {range.to || 'akhir catatan'} · {rows.length}{' '}
        transaksi · {data.profile.timezone}
      </p>
      <div className="mb-5 grid gap-4 md:grid-cols-3">
        <Metric
          label="Total pengeluaran"
          value={formatCurrency(total)}
          detail={`Bahan ${formatCurrency(total - shipping)} + ongkir ${formatCurrency(shipping)}`}
        />
        <Metric
          label="Rata-rata per kiriman"
          value={
            rows.length ? formatCurrency(Math.round(total / rows.length)) : 'Belum ada transaksi'
          }
        />
        <Metric
          label="Transaksi terbesar"
          value={
            rows.length
              ? formatCurrency(Math.max(...rows.map((r) => r.total)))
              : 'Belum ada transaksi'
          }
        />
      </div>
      <div className="figma-two-column mb-6">
        <section className="takita-panel">
          <h2 className="mb-6 text-xl">Belanja per bahan</h2>
          {costs.size ? (
            <div className="space-y-6">
              {[...costs].map(([name, value], index) => (
                <div key={name}>
                  <div className="mb-3 flex justify-between gap-3 text-sm">
                    <strong>{name}</strong>
                    <span>{formatCurrency(value)}</span>
                  </div>
                  <div className="h-3 rounded-full bg-blue-soft">
                    <div
                      className={`h-full rounded-full ${index % 2 ? 'bg-accent' : 'bg-action'}`}
                      style={{
                        width: `${total > shipping ? (value / (total - shipping)) * 100 : 0}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="py-8 text-sm text-muted-ink">Belum ada biaya bahan pada periode ini.</p>
          )}
        </section>
        <TakiTip vertical>
          Bandingkan pengeluaran aktual dengan harga bahan sebelum belanja lagi. Biaya di sini hanya
          berasal dari kiriman yang dicatat.
          <LinkButton to="/prices" className="mt-5 w-full">
            Cek harga bahan
          </LinkButton>
        </TakiTip>
      </div>
      {rows.length ? (
        <div className="space-y-4">
          {rows.map((receipt) => (
            <details
              key={receipt.id}
              open={params.get('receipt') === receipt.id || undefined}
              className="takita-panel"
            >
              <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-3">
                <span>
                  <strong>{receipt.supplier}</strong>
                  <span className="mt-1 block text-sm text-muted-ink">
                    {receipt.time.replace('T', ' ')} · {receipt.lines.length} bahan · Lihat rincian
                  </span>
                </span>
                <strong className="text-xl">{formatCurrency(receipt.total)}</strong>
              </summary>
              <div className="mt-5 space-y-3 border-t border-stroke pt-4">
                {receipt.lines.map((line) => (
                  <div key={line.ingredientId} className="flex flex-wrap justify-between gap-2">
                    <p>
                      {line.name} · {line.quantity} {line.unit} × {formatCurrency(line.price)}
                    </p>
                    <strong>{formatCurrency(Math.ceil(line.quantity * line.price))}</strong>
                  </div>
                ))}
                <p className="text-sm">Ongkir kiriman: {formatCurrency(receipt.shipping)}</p>
                <Notice>
                  Harga pembanding sejenis pada tanggal penerimaan belum tersedia. Laporan
                  menampilkan biaya aktual tanpa klaim penghematan.
                </Notice>
                <p className="break-all text-xs text-muted-ink">Transaksi: {receipt.id}</p>
                <div className="flex flex-wrap gap-2">
                  <LinkButton to={`/shopping/${receipt.planId}`} variant="ghost">
                    Buka rencana
                  </LinkButton>
                  <LinkButton to="/kitchen/history" variant="ghost">
                    Riwayat stok
                  </LinkButton>
                </div>
              </div>
            </details>
          ))}
        </div>
      ) : (
        <EmptyState
          title="Tidak ada transaksi pada periode ini"
          action={
            <Button variant="secondary" onClick={() => setRange({ from: '', to: '' })}>
              Semua tanggal
            </Button>
          }
        >
          Setelah penerimaan dicatat, biaya aktual akan muncul di sini.
        </EmptyState>
      )}
    </>
  )
}
