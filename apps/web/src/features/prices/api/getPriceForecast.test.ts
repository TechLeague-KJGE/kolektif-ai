import { afterEach, expect, it, vi } from 'vitest'
import { getPriceForecast } from './getPriceForecast'
afterEach(() => vi.unstubAllGlobals())
it('menampilkan tujuh kisaran bertanggal dan menyembunyikan prediksi untuk data lama atau kurang', async () => {
  const fetchSpy = vi.fn()
  vi.stubGlobal('fetch', fetchSpy)
  const filters = { ingredient: 'chicken', market: 'Pasar Johar', scenario: 'normal' as const }
  const normal = await getPriceForecast(filters)
  expect(normal.forecast).toHaveLength(7)
  expect(normal.forecast[0].date).toBe('2026-12-26')
  expect(normal.forecast[6].date).toBe('2027-01-01')
  expect(normal.forecast.every((p) => p.low <= p.price && p.price <= p.high)).toBe(true)
  expect((await getPriceForecast({ ...filters, scenario: 'short' })).forecast).toEqual([])
  const stale = await getPriceForecast({ ...filters, scenario: 'stale' })
  expect(stale.forecast).toEqual([])
  expect(stale.history.at(-1)?.date).toBe('2026-12-18')
  await expect(getPriceForecast({ ...filters, scenario: 'failure' })).rejects.toThrow(
    'belum bisa dimuat',
  )
  expect(fetchSpy).not.toHaveBeenCalled()
})
