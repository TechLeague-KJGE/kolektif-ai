import { z } from 'zod'
export const marketSignalSchema = z.object({
  id: z.string(),
  version: z.int(),
  title: z.string(),
  ingredient: z.string(),
  city: z.string(),
  category: z.string(),
  summary: z.string(),
  source: z.string(),
  evidence: z.string(),
  eventAt: z.string(),
  publishedAt: z.string(),
  expiresAt: z.string(),
  status: z.enum(['pending', 'verified', 'rejected', 'expired']),
  reason: z.string(),
  reviewer: z.string().nullable(),
  decidedAt: z.string().nullable(),
})
export type MarketSignal = z.infer<typeof marketSignalSchema>
export const reviewInputSchema = z.object({
  id: z.string(),
  version: z.int(),
  decision: z.enum(['verified', 'rejected']),
  reason: z.string().trim().min(3, 'Jelaskan alasan keputusan.'),
  sourceReviewed: z.boolean(),
})
export type ReviewInput = z.infer<typeof reviewInputSchema>
