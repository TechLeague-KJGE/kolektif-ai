import { demoService } from '@/lib/demo-api'
import { priceSeriesSchema, type PriceFilters } from '../schemas'
export async function getPriceForecast(filters: PriceFilters, signal?: AbortSignal) {
  await demoService(signal)
  const { readPriceSeries } = await import('@/mocks/prices.mock')
  return priceSeriesSchema.parse(readPriceSeries(filters))
}
