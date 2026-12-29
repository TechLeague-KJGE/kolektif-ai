import { z } from 'zod'
const kg = z
  .number()
  .min(0)
  .max(100000)
  .refine((n) => Number(n.toFixed(3)) === n, 'Gunakan maksimal 3 angka desimal.')
const amount = z.int().min(0).max(1e12)
export const planSchema = z.object({
  stock: kg,
  daily: kg,
  days: z.int().min(1).max(7),
  reserve: kg,
  portions: z.int().min(0).max(100000),
  grams: z.int().min(0).max(10000),
  incoming: kg,
  price: z.int().min(1).max(1e9),
  other: amount,
  shipping: amount,
  budget: amount,
})
export type Plan = z.infer<typeof planSchema>
export const estimateSchema = z.object({
  kg: z.number().nonnegative(),
  cost: z.int().nonnegative(),
  total: z.int().nonnegative(),
  balance: z.int(),
  within_budget: z.boolean(),
})
export const pricesSchema = z.object({ prices: z.array(z.number().nonnegative()) })
