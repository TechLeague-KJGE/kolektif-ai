import { demoService } from '@/lib/demo-api'
import { marketSignalSchema, reviewInputSchema, type ReviewInput } from '../schemas'
export async function getMarketSignals(signal?: AbortSignal) {
  await demoService(signal)
  const { readSignals } = await import('@/mocks/market-signals.mock')
  return marketSignalSchema.array().parse(readSignals())
}
export async function saveMarketReview(input: ReviewInput) {
  await demoService()
  const { reviewSignal } = await import('@/mocks/market-signals.mock')
  return marketSignalSchema.parse(reviewSignal(reviewInputSchema.parse(input)))
}
export async function getActiveMarketSignals(
  ingredient: string,
  city: string,
  signal?: AbortSignal,
) {
  await demoService(signal)
  const { readActiveSignals } = await import('@/mocks/market-signals.mock')
  return marketSignalSchema.array().parse(readActiveSignals(ingredient, city))
}
