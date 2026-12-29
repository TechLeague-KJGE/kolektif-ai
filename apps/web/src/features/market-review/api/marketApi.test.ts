import { expect, it } from 'vitest'
import { getActiveMarketSignals, getMarketSignals, saveMarketReview } from './marketApi'
it('menahan verifikasi tanpa sumber, memisahkan antrean dari risiko aktif, dan menolak versi lama', async () => {
  const queue = await getMarketSignals()
  const pending = queue.find((s) => s.status === 'pending')!
  expect(await getActiveMarketSignals('chicken', 'Karawang')).toEqual([])
  const decision = {
    id: pending.id,
    version: pending.version,
    decision: 'verified' as const,
    reason: 'Sumber contoh sesuai periode.',
    sourceReviewed: false,
  }
  await expect(saveMarketReview(decision)).rejects.toThrow('dokumen sumber')
  await saveMarketReview({ ...decision, sourceReviewed: true })
  expect(await getActiveMarketSignals('chicken', 'Karawang')).toHaveLength(1)
  expect(await getActiveMarketSignals('chicken', 'Bandung')).toEqual([])
  await expect(saveMarketReview({ ...decision, sourceReviewed: true })).rejects.toThrow(
    'telah diputuskan',
  )
})
