import type { Workspace } from '@/features/businesses/schemas'
import { availableBudget, spentThisWeek, stockStatus } from '@/features/businesses/lib/workspace'
import { formatCurrency } from '@/lib/format'
import { readPriceSeries } from './prices.mock'

export function createChatReply(
  data: Workspace,
  question: string,
  context?: { ingredient: string; market: string },
) {
  const funds = availableBudget(data)
  if (/anggaran|dana|biaya/i.test(question))
    return {
      text: `Untuk ${data.profile.name}, dana tersedia pada periode latihan 21–27 Desember 2026 ${funds === null ? 'belum ditetapkan' : `adalah ${formatCurrency(funds)}`}. Kecukupan baru dapat diperiksa setelah jumlah bahan, ongkir, dan jadwal lengkap.`,
      card: {
        kind: 'budget',
        budget: data.profile.budget,
        spent: spentThisWeek(data),
        available: funds,
      },
      links: [
        { to: '/settings', label: 'Atur anggaran' },
        { to: '/shopping', label: 'Lihat rencana' },
      ],
    }
  if (/harga|naik|turun/i.test(question)) {
    const market = context?.market ?? data.profile.market
    const ingredient =
      context?.ingredient ??
      (/cabai/i.test(question) ? 'chili' : /beras/i.test(question) ? 'rice' : 'chicken')
    return {
      text: 'Buka seri harga berdasarkan bahan dan pasar untuk memeriksa tanggal, riwayat, dan kisaran contoh. Data latihan bukan observasi pasar atau prediksi model sungguhan.',
      links: [
        { to: '/prices', label: 'Lihat tren harga' },
        { to: '/kitchen', label: 'Cek stok dapur' },
      ],
      card:
        ['Pasar Johar', 'Pasar Klari'].includes(market) &&
        ['chicken', 'chili', 'rice'].includes(ingredient)
          ? { kind: 'price', series: readPriceSeries({ ingredient, market, scenario: 'normal' }) }
          : undefined,
    }
  }
  const low = data.ingredients.filter((i) => i.stock <= i.minimum)
  return {
    text: data.ingredients.length
      ? `Di ${data.profile.name}, ${low.length ? low.map((i) => `${i.name} tersisa ${i.stock} ${i.unit}`).join('; ') : 'semua bahan berada di atas batas minimum'}. Untuk menghitung kebutuhan beberapa hari dan pesanan tambahan, buka rekomendasi lalu pilih periode. Balasan ini adalah simulasi terstruktur, belum memakai AI.`
      : 'Dapur usaha ini masih kosong. Catat bahan dan pemakaian harian dahulu, atau langsung lihat harga yang tersedia.',
    card: {
      kind: 'stock',
      items: data.ingredients.map((i) => ({
        name: i.name,
        stock: i.stock,
        daily: i.daily,
        unit: i.unit,
        status: stockStatus(i),
      })),
    },
    links: [
      { to: '/ai-agent/recommendations', label: 'Siapkan rekomendasi' },
      { to: '/kitchen', label: 'Buka stok dapur' },
    ],
  }
}
