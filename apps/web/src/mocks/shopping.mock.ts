import type { Plan } from '@/features/shopping/schemas'
export const mockPrices = [38500, 38000, 39200, 38700, 39800, 39400, 39000]
// Hanya simulasi starter. Hitung gram bulat agar pecahan kg tidak membulatkan harga terlalu tinggi.
export function mockEstimate(p: Plan) {
  const grams = (kg: number) => Math.round(kg * 1000)
  const needed = Math.max(
    0,
    grams(p.daily) * p.days +
      p.portions * p.grams +
      grams(p.reserve) -
      grams(p.stock) -
      grams(p.incoming),
  )
  const cost = Number((BigInt(needed) * BigInt(p.price) + 999n) / 1000n)
  const total = cost + p.other + p.shipping
  return {
    kg: needed / 1000,
    cost,
    total,
    balance: p.budget - total,
    within_budget: total <= p.budget,
  }
}
