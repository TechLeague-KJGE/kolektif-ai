import { z } from 'zod'
import { demoService } from '@/lib/demo-api'
import { priceSeriesSchema } from '@/features/prices/schemas'
export const chatCardSchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('stock'),
    items: z.array(
      z.object({
        name: z.string(),
        stock: z.number().nonnegative(),
        daily: z.number().nonnegative(),
        unit: z.string(),
        status: z.string(),
      }),
    ),
  }),
  z.object({
    kind: z.literal('budget'),
    budget: z.number().nonnegative().nullable(),
    spent: z.number().nonnegative(),
    available: z.number().nullable(),
  }),
  z.object({ kind: z.literal('price'), series: priceSeriesSchema }),
])
const replySchema = z.object({
  text: z.string(),
  card: chatCardSchema.optional(),
  links: z.array(
    z.object({
      to: z.enum(['/kitchen', '/prices', '/shopping', '/ai-agent/recommendations', '/settings']),
      label: z.string(),
    }),
  ),
})
export type ChatMessage = {
  id: string
  role: 'user' | 'assistant'
  text: string
  links: z.infer<typeof replySchema>['links']
  card?: z.infer<typeof chatCardSchema>
}
export async function askTaki(
  businessId: string,
  question: string,
  context?: { ingredient: string; market: string },
) {
  z.string().trim().min(1).max(2000).parse(question)
  const service = await demoService()
  const { createChatReply } = await import('@/mocks/chat.mock')
  return replySchema.parse(createChatReply(service.readWorkspace(businessId), question, context))
}
