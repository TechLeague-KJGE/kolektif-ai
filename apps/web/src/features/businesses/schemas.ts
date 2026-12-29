import { z } from 'zod'

export const quantitySchema = z
  .number()
  .finite()
  .min(0)
  .max(100000)
  .refine(
    (n) =>
      Math.round(n * 1000) === n * 1000 || Math.abs(Math.round(n * 1000) - n * 1000) < 0.000001,
    'Maksimal tiga desimal.',
  )
export const moneySchema = z.int().min(0).max(1e12)
export const profileSchema = z.object({
  id: z.string(),
  name: z.string().trim().min(1),
  kind: z.string().min(1),
  city: z.string().min(1),
  market: z.string().min(1),
  timezone: z.enum(['Asia/Jakarta', 'Asia/Makassar', 'Asia/Jayapura']),
  budget: moneySchema.nullable(),
})
export const ingredientSchema = z
  .object({
    id: z.string(),
    name: z.string().trim().min(1),
    unit: z.enum(['kg', 'liter', 'buah']),
    stock: quantitySchema,
    daily: quantitySchema,
    reserve: quantitySchema,
    minimum: quantitySchema,
    capacity: quantitySchema.positive(),
    shelfDays: z.int().min(1).max(365),
    alerts: z.boolean(),
  })
  .refine((v) => v.stock <= v.capacity, 'Stok melebihi kapasitas.')
export const recipeSchema = z.object({
  id: z.string(),
  name: z.string().trim().min(1),
  lines: z
    .array(z.object({ ingredientId: z.string(), quantity: quantitySchema.positive() }))
    .min(1),
})
export const orderSchema = z.object({
  id: z.string(),
  label: z.string().min(1),
  recipeId: z.string(),
  portions: z.int().min(1).max(100000),
  readyAt: z.string().min(1),
  status: z.enum(['active', 'completed', 'cancelled']),
  lines: recipeSchema.shape.lines,
})
export const quoteSchema = z.object({
  id: z.string(),
  supplier: z.string().trim().min(1),
  ingredientId: z.string(),
  price: moneySchema.positive(),
  shipping: moneySchema.nullable(),
  arrival: z.string().nullable(),
  validUntil: z.string().min(1),
})
export const planLineSchema = z.object({
  ingredientId: z.string(),
  name: z.string(),
  unit: z.string(),
  quantity: quantitySchema.positive(),
  received: quantitySchema,
  price: moneySchema.positive(),
  stock: quantitySchema,
  routine: quantitySchema,
  extra: quantitySchema,
  reserve: quantitySchema,
})
export const planSchema = z.object({
  id: z.string(),
  version: z.int().positive(),
  revision: z.int(),
  status: z.enum(['draft', 'approved', 'rejected', 'partial', 'completed']),
  createdAt: z.string(),
  start: z.string(),
  days: z.int().min(1).max(7),
  supplier: z.string(),
  arrival: z.string(),
  shipping: moneySchema,
  orderIds: z.array(z.string()),
  lines: z.array(planLineSchema).min(1),
  total: moneySchema,
  issues: z.array(z.string()),
  source: z.enum(['manual', 'agent']),
  decisions: z.array(
    z.object({ version: z.int(), action: z.string(), time: z.string(), total: moneySchema }),
  ),
  previousTotal: moneySchema.nullable(),
})
export const receiptSchema = z.object({
  id: z.string(),
  planId: z.string(),
  supplier: z.string(),
  time: z.string(),
  shipping: moneySchema,
  total: moneySchema,
  lines: z.array(
    z.object({
      ingredientId: z.string(),
      name: z.string(),
      unit: z.string(),
      quantity: quantitySchema.positive(),
      price: moneySchema,
      marketPrice: moneySchema.nullable(),
    }),
  ),
})
export const runSchema = z.object({
  id: z.string(),
  goal: z.string(),
  days: z.int().min(1).max(7),
  orderIds: z.array(z.string()),
  status: z.enum(['clarification', 'running', 'completed', 'failed']),
  step: z.string(),
  planId: z.string().nullable(),
  time: z.string(),
  question: z.string().nullable(),
})
export const workspaceSchema = z.object({
  profile: profileSchema,
  revision: z.int(),
  ingredients: z.array(ingredientSchema),
  recipes: z.array(recipeSchema),
  orders: z.array(orderSchema),
  quotes: z.array(quoteSchema),
  plans: z.array(planSchema),
  receipts: z.array(receiptSchema),
  runs: z.array(runSchema),
  movements: z.array(
    z.object({
      id: z.string(),
      ingredientId: z.string(),
      name: z.string(),
      unit: z.string(),
      kind: z.enum(['initial', 'correction', 'usage', 'damage', 'receipt']),
      quantity: z.number(),
      before: quantitySchema,
      after: quantitySchema,
      reason: z.string(),
      time: z.string(),
      receiptId: z.string().nullable(),
    }),
  ),
  readNotifications: z.array(z.string()),
})
export type Profile = z.infer<typeof profileSchema>
export type Ingredient = z.infer<typeof ingredientSchema>
export type Recipe = z.infer<typeof recipeSchema>
export type CustomerOrder = z.infer<typeof orderSchema>
export type Quote = z.infer<typeof quoteSchema>
export type ShoppingPlan = z.infer<typeof planSchema>
export type Receipt = z.infer<typeof receiptSchema>
export type AgentRun = z.infer<typeof runSchema>
export type Workspace = z.infer<typeof workspaceSchema>
