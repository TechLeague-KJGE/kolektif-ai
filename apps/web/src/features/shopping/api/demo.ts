import { request } from '@/lib/http'
import { pricesSchema, estimateSchema, type Plan } from '../schemas'
export const isMock = import.meta.env.DEV && import.meta.env.MODE === 'mock'

export async function getPrices(signal?: AbortSignal) {
  const response = isMock
    ? { prices: (await import('@/mocks/shopping.mock')).mockPrices }
    : await request('demo/prices', { signal })
  return pricesSchema.parse(response).prices.map((harga, i) => ({ hari: 'H' + (i + 1), harga }))
}
export async function estimate(plan: Plan) {
  const response = isMock
    ? (await import('@/mocks/shopping.mock')).mockEstimate(plan)
    : await request('demo/estimate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(plan),
      })
  return estimateSchema.parse(response)
}
