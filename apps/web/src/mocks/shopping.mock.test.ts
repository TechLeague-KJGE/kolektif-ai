import { describe, expect, it } from 'vitest'
import { planSchema } from '@/features/shopping/schemas'
import { mockEstimate } from './shopping.mock'
const order = {
  stock: 7,
  daily: 3.5,
  days: 3,
  reserve: 3.5,
  portions: 50,
  grams: 70,
  incoming: 0,
  price: 39000,
  other: 288000,
  shipping: 2500,
  budget: 700000,
}
describe('Simulasi lokal sesuai kalkulator awal', () => {
  it('mengizinkan total tepat di batas', () => {
    expect(mockEstimate(order)).toEqual({
      kg: 10.5,
      cost: 409500,
      total: 700000,
      balance: 0,
      within_budget: true,
    })
  })
  it('mendeteksi kelebihan satu rupiah', () => {
    expect(mockEstimate({ ...order, shipping: 2501 })).toMatchObject({
      balance: -1,
      within_budget: false,
    })
  })
  it('mengurangi kiriman pasti tanpa membeli jumlah negatif', () => {
    expect(mockEstimate({ ...order, incoming: 12 }).kg).toBe(0)
  })
  it('mempertahankan presisi gram dan pembulatan rupiah', () => {
    expect(mockEstimate({ ...order, incoming: 10.499, price: 39001 }).cost).toBe(40)
  })
  it('menolak stok negatif dan periode yang melebihi batas', () => {
    expect(planSchema.safeParse({ ...order, stock: -1 }).success).toBe(false)
    expect(planSchema.safeParse({ ...order, days: 8 }).success).toBe(false)
  })
})
