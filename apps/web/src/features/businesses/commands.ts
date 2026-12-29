import { z } from 'zod'
import {
  ingredientSchema,
  moneySchema,
  orderSchema,
  profileSchema,
  quantitySchema,
  quoteSchema,
  recipeSchema,
} from './schemas'

export const planInputSchema = z.object({
  start: z.string().min(1),
  days: z.int().min(1).max(7),
  supplier: z.string().trim().min(1),
  arrival: z.string().min(1),
  shipping: moneySchema,
  lines: z
    .array(
      z.object({
        ingredientId: z.string(),
        quantity: quantitySchema.positive(),
        price: moneySchema.positive(),
      }),
    )
    .min(1),
})
export const commandSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('profile'), profile: profileSchema }),
  z.object({
    type: z.literal('ingredient'),
    ingredient: ingredientSchema,
    reason: z.string().min(1),
  }),
  z.object({
    type: z.literal('movement'),
    ingredientId: z.string(),
    quantity: quantitySchema.positive(),
    kind: z.enum(['usage', 'damage']),
    reason: z.string().min(1),
  }),
  z.object({ type: z.literal('recipe'), recipe: recipeSchema }),
  z.object({ type: z.literal('order'), order: orderSchema.omit({ lines: true }) }),
  z.object({ type: z.literal('quote'), quote: quoteSchema }),
  z.object({ type: z.literal('plan'), id: z.string(), version: z.int(), input: planInputSchema }),
  z.object({
    type: z.literal('decision'),
    id: z.string(),
    version: z.int(),
    decision: z.enum(['approve', 'reject']),
  }),
  z.object({
    type: z.literal('receipt'),
    id: z.string(),
    planId: z.string(),
    time: z.string().min(1),
    shipping: moneySchema,
    lines: z
      .array(
        z.object({
          ingredientId: z.string(),
          quantity: quantitySchema,
          price: moneySchema.positive(),
        }),
      )
      .min(1),
  }),
  z.object({
    type: z.literal('run'),
    id: z.string(),
    goal: z.string().trim().min(1),
    days: z.int().min(1).max(7),
    orderIds: z.array(z.string()),
    scenario: z.enum(['normal', 'clarification', 'failure']),
  }),
  z.object({ type: z.literal('continue-run'), id: z.string(), orderIds: z.array(z.string()) }),
  z.object({ type: z.literal('finish-run'), id: z.string() }),
  z.object({ type: z.literal('read-notifications'), ids: z.array(z.string()) }),
  z.object({
    type: z.literal('alert-rule'),
    ingredientId: z.string(),
    minimum: quantitySchema,
    enabled: z.boolean(),
  }),
])
export type WorkspaceCommand = z.infer<typeof commandSchema>
export type PlanInput = z.infer<typeof planInputSchema>
