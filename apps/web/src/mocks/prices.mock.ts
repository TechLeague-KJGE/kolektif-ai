import type { PriceFilters, PriceSeries } from '@/features/prices/schemas'

const dates = [
  '2026-12-26',
  '2026-12-27',
  '2026-12-28',
  '2026-12-29',
  '2026-12-30',
  '2026-12-31',
  '2027-01-01',
]
const fixtures: Record<
  string,
  { name: string; history: number[]; forecast: [number, number, number][] }
> = {
  chicken: {
    name: 'Ayam ras',
    history: [39200, 39000, 39500, 38800, 38900, 38500],
    forecast: [
      [37700, 38600, 39500],
      [37900, 38800, 39900],
      [38100, 39100, 40200],
      [38300, 39400, 40500],
      [38500, 39600, 40800],
      [38800, 39900, 41100],
      [38900, 40200, 41500],
    ],
  },
  chili: {
    name: 'Cabai merah',
    history: [51000, 53000, 55000, 54500, 55200, 56000],
    forecast: [
      [54000, 56200, 58400],
      [54500, 56800, 59100],
      [54700, 57000, 59400],
      [55000, 57500, 60000],
      [55100, 57800, 60500],
      [55400, 58000, 60600],
      [55500, 58300, 61200],
    ],
  },
  rice: { name: 'Beras', history: [14100, 14100, 14000, 14200, 14000, 14000], forecast: [] },
}
export function readPriceSeries(filters: PriceFilters): PriceSeries {
  if (filters.scenario === 'failure')
    throw new Error('Harga belum bisa dimuat. Gangguan ini adalah skenario latihan.')
  const fixture = fixtures[filters.ingredient]
  if (!fixture) throw new Error('Seri bahan ini belum tersedia.')
  if (!['Pasar Johar', 'Pasar Klari'].includes(filters.market))
    throw new Error('Belum ada seri latihan untuk pasar ini. Pilih Pasar Johar atau Pasar Klari.')
  const quality =
    filters.scenario === 'stale'
      ? 'stale'
      : filters.scenario === 'short' || !fixture.forecast.length || filters.market === 'Pasar Klari'
        ? 'short'
        : 'ready'
  return {
    name: fixture.name,
    market: filters.market,
    city: 'Karawang',
    unit: 'kg',
    source: 'Dataset fiktif Takita · bukan observasi pasar',
    updatedAt: quality === 'stale' ? '2026-12-18T09:00:00+07:00' : '2026-12-25T09:00:00+07:00',
    model: 'Fixture FE v1 · bukan model ML',
    quality,
    reason:
      quality === 'stale'
        ? 'Data terakhir 18 Desember. Prediksi disembunyikan karena data terlambat.'
        : quality === 'short'
          ? 'Riwayat harga belum cukup untuk membuat prediksi 7 hari.'
          : 'Contoh kisaran untuk meninjau tampilan. Bukan saran harga atau hasil model sungguhan.',
    confidence: 'Belum terukur',
    history: fixture.history.slice(quality === 'short' ? -2 : 0).map((price, index, rows) => ({
      date: `2026-12-${(quality === 'stale' ? 18 : 25) - rows.length + index + 1}`,
      price,
    })),
    forecast:
      quality === 'ready'
        ? fixture.forecast.map(([low, price, high], index) => ({
            date: dates[index],
            low,
            price,
            high,
          }))
        : [],
  }
}
