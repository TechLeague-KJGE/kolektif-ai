import { useForm } from 'react-hook-form'
import { useEffect } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  AreaChart,
  Area,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  ArrowRight,
  ChartNoAxesCombined,
  FlaskConical,
  Info,
  ShoppingBasket,
  Wallet,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { TakitaLogo } from '@/components/shared/TakitaLogo'
import takiGreeting from '@/assets/takita/mascot/taki-sapa.png'
import Account from '@/features/auth/components/Account'
import { formatCurrency as money } from '@/lib/format'
import { isMock } from '../api/demo'
import { useDemo } from '../hooks/useDemo'
import { type Plan, planSchema } from '../schemas'

const fields = [
  ['stock', 'Stok layak (kg)', 7],
  ['daily', 'Pemakaian per hari (kg)', 3.5],
  ['days', 'Periode (hari)', 3],
  ['reserve', 'Stok pengaman (kg)', 3.5],
  ['portions', 'Porsi tambahan', 50],
  ['grams', 'Gram per porsi', 70],
  ['incoming', 'Kiriman pasti (kg)', 0],
  ['price', 'Harga per kg (Rp)', 39000],
  ['other', 'Bahan lain (Rp)', 288000],
  ['shipping', 'Total ongkir (Rp)', 2500],
  ['budget', 'Anggaran (Rp)', 700000],
] as const satisfies readonly (readonly [keyof Plan, string, number])[]

const fieldGroups = [
  { title: 'Stok dan pemakaian', fields: ['stock', 'daily', 'reserve', 'incoming'] },
  { title: 'Periode dan pesanan tambahan', fields: ['days', 'portions', 'grams'] },
  { title: 'Harga dan anggaran', fields: ['price', 'other', 'shipping', 'budget'] },
] as const

export function ShoppingDemoPage() {
  useEffect(() => {
    document.title = 'Takita · Simulasi belanja'
  }, [])
  const { prices, calculation } = useDemo()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Plan>({ resolver: zodResolver(planSchema) })
  const result = calculation.data
  const busy = calculation.isPending
  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-control focus:bg-surface focus:p-3 focus:text-link"
      >
        Lewati ke konten
      </a>
      <header className="border-b border-stroke bg-surface">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <a
            href="/welcome"
            className="inline-flex rounded-control"
            aria-label="Takita · halaman awal"
          >
            <TakitaLogo />
          </a>
          <span className="inline-flex max-w-36 items-center gap-2 rounded-control bg-blue-soft px-3 py-2 text-xs font-bold text-action-hover sm:max-w-none sm:rounded-full sm:text-sm">
            <FlaskConical size={16} className="shrink-0" aria-hidden="true" />
            {isMock ? 'Mode FE · Data contoh' : 'Demo · Data sintetis'}
          </span>
        </div>
      </header>
      <main id="main-content" tabIndex={-1} className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <section
          aria-labelledby="demo-title"
          className="mb-6 flex items-center justify-between gap-4 rounded-banner bg-blue-soft px-5 py-6 sm:px-8"
        >
          <div className="max-w-xl">
            <p className="mb-2 text-sm font-bold text-action-hover">Coba hitung sebelum belanja</p>
            <h1 id="demo-title" className="text-[23px] sm:text-[28px]">
              Rencana belanja ayam
            </h1>
            <p className="mt-3 text-muted-ink">
              Hitung kebutuhan untuk 1–7 hari, lalu cek sisa anggaranmu.
            </p>
            <p className="mt-1 text-sm text-muted-ink">Simulasi ini tidak mengubah stok.</p>
          </div>
          <img
            src={takiGreeting}
            width={1254}
            height={1254}
            alt=""
            className="hidden size-36 shrink-0 object-contain sm:block lg:size-40"
          />
        </section>

        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
          <section aria-labelledby="kitchen-title" className="takita-panel min-w-0">
            <div className="mb-6 flex items-center gap-3">
              <span className="rounded-control bg-blue-soft p-3 text-action">
                <ShoppingBasket size={22} aria-hidden="true" />
              </span>
              <div>
                <h2 id="kitchen-title" className="text-xl">
                  Kondisi dapur
                </h2>
                <p className="mt-1 text-sm text-muted-ink">
                  Ubah angka contoh sesuai skenario yang ingin dicoba.
                </p>
              </div>
            </div>
            <form
              noValidate
              aria-busy={busy}
              onSubmit={handleSubmit((values) => {
                if (!busy) calculation.mutate(values)
              })}
              onChange={() => calculation.reset()}
              className="space-y-6"
            >
              {fieldGroups.map((group) => (
                <fieldset
                  key={group.title}
                  disabled={busy}
                  className="min-w-0 border-t border-stroke pt-4"
                >
                  <legend className="pr-3 text-sm font-bold">{group.title}</legend>
                  <div className="grid gap-4 sm:grid-cols-2">
                    {fields
                      .filter(([id]) => group.fields.some((field) => field === id))
                      .map(([id, label, value]) => (
                        <div key={id} className="min-w-0">
                          <label htmlFor={`plan-${id}`} className="mb-2 block text-sm font-bold">
                            {label}
                          </label>
                          <Input
                            id={`plan-${id}`}
                            type="number"
                            required
                            {...register(id, { valueAsNumber: true })}
                            aria-invalid={Boolean(errors[id])}
                            aria-describedby={errors[id] ? `plan-${id}-error` : undefined}
                            defaultValue={value}
                            min={['days', 'price'].includes(id) ? 1 : 0}
                            max={id === 'days' ? 7 : undefined}
                            step={label.includes('(kg)') ? 0.001 : 1}
                            className="tabular-nums"
                          />
                          {errors[id] && (
                            <p id={`plan-${id}-error`} className="mt-2 text-sm text-danger">
                              {id === 'days'
                                ? 'Isi periode 1–7 hari.'
                                : 'Periksa batas nilai dan satuan.'}
                            </p>
                          )}
                        </div>
                      ))}
                  </div>
                </fieldset>
              ))}
              <div>
                <Button type="submit" isLoading={busy} className="w-full">
                  {busy ? 'Menghitung…' : 'Hitung belanja'}
                  {!busy && <ArrowRight size={18} aria-hidden="true" />}
                </Button>
                <p className="mt-3 text-center text-sm text-muted-ink">
                  Hasilnya adalah simulasi, bukan pesanan ke pemasok.
                </p>
              </div>
              {calculation.isError && (
                <p role="alert" className="rounded-control bg-danger-soft p-3 text-sm text-danger">
                  Perhitungan gagal. Isianmu tetap tersimpan. Periksa koneksi lalu tekan Hitung
                  belanja untuk mencoba lagi.
                </p>
              )}
            </form>
          </section>
          <div className="grid min-w-0 gap-5">
            <section aria-labelledby="summary-title" aria-busy={busy} className="takita-panel">
              <div className="mb-5 flex items-center gap-3">
                <span className="rounded-control bg-accent-soft p-3 text-accent-ink">
                  <Wallet size={22} aria-hidden="true" />
                </span>
                <h2 id="summary-title" className="text-xl">
                  Ringkasan belanja
                </h2>
              </div>
              <div aria-live="polite" aria-atomic="true">
                {result ? (
                  <>
                    <div className="rounded-tile bg-blue-soft p-5">
                      <p className="text-sm text-muted-ink">Ayam yang perlu dibeli</p>
                      <p className="mt-2 font-heading text-[32px] font-bold leading-tight tabular-nums text-action-hover">
                        {result.kg.toLocaleString('id-ID')} kg
                      </p>
                    </div>
                    <dl className="mt-5 space-y-4 tabular-nums">
                      <div className="flex flex-wrap justify-between gap-x-4 gap-y-1">
                        <dt className="text-muted-ink">Biaya ayam</dt>
                        <dd className="font-bold">{money(result.cost)}</dd>
                      </div>
                      <div className="border-t border-stroke pt-4">
                        <dt className="text-sm text-muted-ink">
                          Total termasuk bahan lain dan ongkir
                        </dt>
                        <dd className="mt-1 break-words font-heading text-2xl font-bold">
                          {money(result.total)}
                        </dd>
                      </div>
                    </dl>
                    <p
                      className={`mt-5 rounded-control p-4 font-bold tabular-nums ${result.within_budget ? 'bg-blue-soft text-action-hover' : 'bg-danger-soft text-danger'}`}
                    >
                      {result.within_budget ? 'Sisa anggaran' : 'Melebihi anggaran'}{' '}
                      {money(Math.abs(result.balance))}
                    </p>
                  </>
                ) : (
                  <div className="rounded-tile border border-dashed border-control bg-canvas px-5 py-8">
                    <p className="font-bold">
                      {busy ? 'Sedang menghitung kebutuhan…' : 'Siap cek kebutuhanmu?'}
                    </p>
                    <p className="mt-2 text-sm text-muted-ink">
                      Tekan “Hitung belanja” untuk melihat jumlah pembelian dan sisa anggaran.
                    </p>
                  </div>
                )}
              </div>
            </section>

            <section aria-labelledby="prices-title" className="takita-panel takita-chart min-w-0">
              <div className="mb-2 flex items-center gap-3">
                <ChartNoAxesCombined
                  size={22}
                  className="shrink-0 text-action"
                  aria-hidden="true"
                />
                <h2 id="prices-title" className="text-lg sm:text-xl">
                  Riwayat harga · Rp/kg
                </h2>
              </div>
              <p className="mb-5 text-sm text-muted-ink">Contoh tujuh hari untuk menguji grafik.</p>
              {prices.isPending ? (
                <p role="status" className="rounded-control bg-canvas p-5 text-muted-ink">
                  Memuat harga…
                </p>
              ) : prices.isError ? (
                <div role="alert" className="rounded-control bg-warning-soft p-4 text-warning">
                  <p>Riwayat harga belum tersedia.</p>
                  <Button
                    variant="secondary"
                    className="mt-3"
                    isLoading={prices.isFetching}
                    onClick={() => prices.refetch()}
                  >
                    Coba lagi
                  </Button>
                </div>
              ) : !prices.data.length ? (
                <p className="rounded-control bg-canvas p-5 text-muted-ink">Belum ada harga.</p>
              ) : (
                <>
                  <div
                    role="img"
                    aria-label="Grafik riwayat harga ayam contoh selama tujuh hari. Nilai lengkap tersedia pada tabel di bawah."
                  >
                    <ResponsiveContainer width="100%" height={220}>
                      <AreaChart
                        data={prices.data}
                        margin={{ top: 8, right: 8, bottom: 0, left: 0 }}
                      >
                        <CartesianGrid
                          stroke="var(--color-stroke)"
                          vertical={false}
                          strokeDasharray="4 4"
                        />
                        <XAxis
                          dataKey="hari"
                          tickLine={false}
                          axisLine={false}
                          tick={{ fill: 'var(--color-muted-ink)', fontSize: 12 }}
                          tickMargin={10}
                        />
                        <YAxis
                          width={58}
                          domain={['dataMin - 500', 'dataMax + 500']}
                          tickLine={false}
                          axisLine={false}
                          tick={{ fill: 'var(--color-muted-ink)', fontSize: 12 }}
                          tickFormatter={(value: number) => value.toLocaleString('id-ID')}
                        />
                        <Tooltip
                          formatter={(value) => (typeof value === 'number' ? money(value) : '—')}
                        />
                        <Area
                          type="linear"
                          dataKey="harga"
                          name="Harga ayam"
                          stroke="var(--color-action)"
                          strokeWidth={3}
                          fill="var(--color-blue-soft)"
                          isAnimationActive={false}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                  <p className="sr-only">
                    {prices.data.map((p) => p.hari + ' ' + money(p.harga)).join(', ')}
                  </p>
                  <details className="mt-4 border-t border-stroke pt-3">
                    <summary className="min-h-11 cursor-pointer py-2 text-sm font-bold text-link">
                      Lihat tabel harga
                    </summary>
                    <table className="mt-2 w-full text-sm tabular-nums">
                      <caption className="sr-only">
                        Harga ayam contoh per kilogram selama tujuh hari
                      </caption>
                      <thead>
                        <tr className="border-b border-stroke">
                          <th scope="col" className="py-2 text-left">
                            Hari contoh
                          </th>
                          <th scope="col" className="py-2 text-right">
                            Harga per kg
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {prices.data.map((point) => (
                          <tr key={point.hari} className="border-b border-stroke last:border-0">
                            <th scope="row" className="py-2 text-left font-normal">
                              {point.hari}
                            </th>
                            <td className="py-2 text-right">{money(point.harga)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </details>
                </>
              )}
            </section>
            <aside className="flex items-start gap-3 rounded-tile bg-accent-soft p-4 text-sm text-ink">
              <Info size={20} aria-hidden="true" className="mt-0.5 shrink-0 text-accent-ink" />
              <p>
                Angka di halaman ini adalah data simulasi untuk mencoba Takita. Harga dan hasil
                hitungan bukan rekomendasi belanja nyata.
              </p>
            </aside>
          </div>
        </div>
        {!isMock && <Account />}
        <footer className="mt-8 border-t border-stroke pt-5 text-center text-sm text-muted-ink">
          Takita · Bantu hitung, kamu yang putuskan.
          <a
            href="/welcome"
            className="mx-auto mt-2 flex min-h-11 w-fit items-center font-bold text-link hover:underline"
          >
            Lihat halaman awal Takita
          </a>
        </footer>
      </main>
    </>
  )
}
