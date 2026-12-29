import type { Ingredient, Workspace } from '../schemas'

export function stockStatus(item: Ingredient) {
  return item.stock === 0 ? 'Habis' : item.stock <= item.minimum ? 'Menipis' : 'Cukup'
}
export function spentThisWeek(data: Workspace) {
  // Periode latihan eksplisit. BE akan mengembalikan periode dan dana tersedia.
  return data.receipts
    .filter((r) => r.time.slice(0, 10) >= '2026-12-21' && r.time.slice(0, 10) <= '2026-12-27')
    .reduce((sum, r) => sum + r.total, 0)
}
export function availableBudget(data: Workspace) {
  return data.profile.budget === null ? null : data.profile.budget - spentThisWeek(data)
}
export function getNotifications(data: Workspace) {
  return [
    ...data.ingredients
      .filter((i) => i.alerts && i.stock <= i.minimum)
      .map((i) => ({
        id: `stock-${i.id}`,
        title: `${i.name} ${i.stock === 0 ? 'habis' : 'menipis'}`,
        description: `Stok ${i.stock} ${i.unit}, batas minimum ${i.minimum} ${i.unit}.`,
        to: `/kitchen?ingredient=${i.id}`,
      })),
    ...data.plans
      .filter((p) => p.status === 'draft')
      .map((p) => ({
        id: `plan-${p.id}-${p.version}`,
        title: 'Rencana menunggu keputusanmu',
        description: `${p.id} · versi ${p.version}`,
        to: `/shopping/${p.id}`,
      })),
  ].map((n) => ({ ...n, read: data.readNotifications.includes(n.id) }))
}
