import { z } from 'zod'
export const priceSeriesSchema = z
  .object({
    name: z.string(),
    market: z.string(),
    city: z.string(),
    unit: z.string(),
    source: z.string(),
    updatedAt: z.string(),
    model: z.string(),
    quality: z.enum(['ready', 'short', 'stale']),
    reason: z.string(),
    confidence: z.string(),
    history: z.array(z.object({ date: z.string(), price: z.number().nonnegative() })),
    forecast: z.array(
      z
        .object({
          date: z.string(),
          low: z.number().nonnegative(),
          price: z.number().nonnegative(),
          high: z.number().nonnegative(),
        })
        .refine((p) => p.low <= p.price && p.price <= p.high),
    ),
  })
  .superRefine((series, context) => {
    if (series.quality !== 'ready' && series.forecast.length)
      context.addIssue({
        code: 'custom',
        path: ['forecast'],
        message: 'Prediksi tidak boleh tampil untuk data yang tidak layak.',
      })
    if (series.quality === 'ready') {
      if (!series.source.trim() || series.forecast.length !== 7 || !series.history.length)
        context.addIssue({
          code: 'custom',
          path: ['forecast'],
          message: 'Seri layak memerlukan sumber, riwayat, dan tujuh tanggal prediksi.',
        })
      const lastDate = series.history.at(-1)?.date
      if (lastDate)
        series.forecast.forEach((point, index) => {
          const expected = new Date(`${lastDate}T00:00:00Z`)
          expected.setUTCDate(expected.getUTCDate() + index + 1)
          if (
            !Number.isFinite(expected.getTime()) ||
            point.date !== expected.toISOString().slice(0, 10)
          )
            context.addIssue({
              code: 'custom',
              path: ['forecast', index, 'date'],
              message: 'Tanggal prediksi harus berurutan setelah riwayat.',
            })
        })
    }
  })
export type PriceSeries = z.infer<typeof priceSeriesSchema>
export type PriceFilters = {
  ingredient: string
  market: string
  scenario: 'normal' | 'short' | 'stale' | 'failure'
}
