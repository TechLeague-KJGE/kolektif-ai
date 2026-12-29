import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useQueries, useQuery } from '@tanstack/react-query'
import { useBusiness } from '@/features/businesses/BusinessContext'
import { WorkspaceView, ScreenHeading, Notice, DataTable } from '@/components/shared/WorkspaceUi'
import { IngredientIcon } from '@/components/shared/IngredientIcon'
import { TakiTip } from '@/components/shared/TakiTip'
import { LinkButton } from '@/components/shared/LinkButton'
import { Button } from '@/components/ui/button'
import { getPriceForecast } from '../api/getPriceForecast'
import { PriceChart } from '../components/PriceChart'
import type { PriceFilters } from '../schemas'
import type { Workspace } from '@/features/businesses/schemas'
import { formatCurrency } from '@/lib/format'
import { MarketRisks } from '@/features/market-review/components/MarketRisks'

const ingredients = [
  { id: 'chicken', name: 'Ayam ras' },
  { id: 'chili', name: 'Cabai merah' },
  { id: 'rice', name: 'Beras' },
]
export function PricesPage() {
  return <WorkspaceView>{(data) => <PricesContent data={data} />}</WorkspaceView>
}
function PricesContent({ data }: { data: Workspace }) {
  const { session } = useBusiness()
  const [params, setParams] = useSearchParams()
  const ingredient = params.get('ingredient') ?? 'chicken'
  const market = params.get('market') ?? data.profile.market
  const [scenario, setScenario] = useState<PriceFilters['scenario']>('normal')
  const queryOptions = (id: string) => ({
    queryKey: ['prices', session?.userId, data.profile.id, id, market, scenario],
    queryFn: ({ signal }: { signal: AbortSignal }) =>
      getPriceForecast({ ingredient: id, market, scenario }, signal),
    retry: false,
  })
  const query = useQuery(queryOptions(ingredient))
  const prices = useQueries({ queries: ingredients.map((i) => queryOptions(i.id)) })
  function update(key: string, value: string) {
    setParams((p) => {
      p.set(key, value)
      return p
    })
  }
  const series = query.data
  const last = series?.history.at(-1)
  const previous = series?.history.at(-2)
  return (
    <>
      <ScreenHeading
        title="Harga pasar hari ini"
        description={`${market} · Harga per kilogram · Data contoh`}
        action={
          <LinkButton
            to={`/ai-agent?ingredient=${ingredient}&market=${encodeURIComponent(market)}`}
          >
            Tanya Taki
          </LinkButton>
        }
      />
      <div className="figma-two-column">
        <div className="min-w-0 space-y-4">
          <section className="takita-panel" data-tour="price-chart">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl">Tren harga</h2>
              <select
                aria-label="Bahan harga"
                className="min-h-11 max-w-full rounded-control border border-stroke bg-surface px-3 text-sm"
                value={ingredient}
                onChange={(e) => update('ingredient', e.target.value)}
              >
                {ingredients.map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.name}
                  </option>
                ))}
              </select>
            </div>
            {query.isPending && <Notice>Memuat seri harga…</Notice>}
            {query.isError && (
              <div className="space-y-3">
                <Notice danger>{query.error.message}</Notice>
                <Button onClick={() => void query.refetch()}>Coba lagi</Button>
              </div>
            )}
            {series && (
              <>
                <div className="mb-4">
                  <p className="font-heading text-[28px] font-bold">
                    {last ? formatCurrency(last.price) : 'Belum tersedia'}{' '}
                    <span className="font-sans text-sm font-normal">/ {series.unit}</span>
                  </p>
                  <p className="mt-1 text-xs text-muted-ink">
                    {series.market} · {last?.date}
                  </p>
                  {previous && last && (
                    <p className="mt-1 text-xs text-action">
                      {last.price >= previous.price ? 'Naik' : 'Turun'}{' '}
                      {formatCurrency(Math.abs(last.price - previous.price))} dibanding{' '}
                      {previous.date}
                    </p>
                  )}
                </div>
                <PriceChart series={series} compact />
                <p className="mt-4 rounded-control bg-accent-soft px-3 py-2 text-xs">
                  <strong className="text-accent-ink">Saran Taki · </strong>
                  {series.quality === 'ready'
                    ? 'Periksa stok dan kebutuhan sebelum belanja.'
                    : series.reason}
                </p>
              </>
            )}
          </section>
          <TakiTip title="Bandingkan harga bersama Taki">
            Cocokkan harga pasar dengan stok dan kebutuhan warungmu sebelum menentukan waktu beli.
          </TakiTip>
          <p className="text-xs text-muted-ink">
            Harga prediksi bisa berubah mengikuti kondisi pasar.
          </p>
        </div>
        <aside className="takita-panel" data-tour="price-list">
          <h2 className="text-xl">Daftar harga</h2>
          <p className="mb-4 mt-1 text-xs text-muted-ink">Perubahan dari catatan sebelumnya</p>
          <div className="space-y-2">
            {ingredients.map((item, index) => {
              const result = prices[index]
              const latest = result.data?.history.at(-1)
              const before = result.data?.history.at(-2)
              const change =
                latest && before ? ((latest.price - before.price) / before.price) * 100 : null
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={ingredient === item.id}
                  onClick={() => update('ingredient', item.id)}
                  className={`flex min-h-24 w-full items-center gap-3 rounded-control p-3 text-left ${ingredient === item.id ? 'bg-blue-soft' : 'hover:bg-canvas'}`}
                >
                  <IngredientIcon name={item.name} />
                  <span className="flex-1 text-sm">
                    <strong className="block">{item.name}</strong>
                    <span className="text-xs text-muted-ink">per kg</span>
                  </span>
                  <span className="text-right text-sm">
                    <strong className="block">
                      {latest
                        ? formatCurrency(latest.price)
                        : result.isPending
                          ? 'Memuat…'
                          : 'Tidak tersedia'}
                    </strong>
                    {change !== null && (
                      <span className={`text-xs ${change > 0 ? 'text-accent-ink' : 'text-action'}`}>
                        {change > 0 ? '+' : ''}
                        {change.toLocaleString('id-ID', { maximumFractionDigits: 2 })}%
                      </span>
                    )}
                  </span>
                </button>
              )
            })}
          </div>
          <details className="mt-4 border-t border-stroke pt-3">
            <summary className="cursor-pointer py-2 text-sm font-bold text-link">
              Pasar & kondisi simulasi
            </summary>
            <label className="mt-3 block text-sm">
              Wilayah & pasar
              <select
                aria-label="Wilayah dan pasar"
                className="takita-select mt-2"
                value={market}
                onChange={(e) => update('market', e.target.value)}
              >
                {!['Pasar Johar', 'Pasar Klari'].includes(market) && <option>{market}</option>}
                <option>Pasar Johar</option>
                <option>Pasar Klari</option>
              </select>
            </label>
            <label className="mt-4 block text-sm">
              Kondisi data contoh
              <select
                className="takita-select mt-2"
                value={scenario}
                onChange={(e) => setScenario(e.target.value as PriceFilters['scenario'])}
              >
                <option value="normal">Tersedia</option>
                <option value="short">Data kurang</option>
                <option value="stale">Data terlambat</option>
                <option value="failure">Gagal memuat</option>
              </select>
            </label>
          </details>
        </aside>
      </div>
      {series && (
        <details className="takita-panel mt-5">
          <summary className="cursor-pointer font-bold text-link">
            Lihat tabel tujuh hari dan alasan prediksi
          </summary>
          <p className="my-4 text-sm text-muted-ink">
            {series.source} · Pembaruan {series.updatedAt.slice(0, 10)} · {series.model}
            <br />
            Keyakinan: {series.confidence}. {series.reason}
          </p>
          <DataTable
            caption="Harga per kilogram berdasarkan tanggal"
            headers={['Tanggal', 'Jenis', 'Batas bawah', 'Harga / tengah', 'Batas atas']}
          >
            {series.history.map((r) => (
              <tr key={r.date}>
                <td className="takita-cell">{r.date}</td>
                <td className="takita-cell">Riwayat</td>
                <td className="takita-cell">—</td>
                <td className="takita-cell">{formatCurrency(r.price)}</td>
                <td className="takita-cell">—</td>
              </tr>
            ))}
            {series.forecast.map((r) => (
              <tr key={r.date}>
                <td className="takita-cell">{r.date}</td>
                <td className="takita-cell">Perkiraan contoh</td>
                <td className="takita-cell">{formatCurrency(r.low)}</td>
                <td className="takita-cell">{formatCurrency(r.price)}</td>
                <td className="takita-cell">{formatCurrency(r.high)}</td>
              </tr>
            ))}
          </DataTable>
        </details>
      )}
      <details className="takita-panel mt-4">
        <summary className="cursor-pointer font-bold text-link">Faktor risiko pasar</summary>
        <div className="mt-4">
          <MarketRisks ingredient={ingredient} />
        </div>
      </details>
    </>
  )
}
