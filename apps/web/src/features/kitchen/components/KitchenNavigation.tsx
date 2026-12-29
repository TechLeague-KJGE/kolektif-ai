import { LocalNavigation } from '@/components/shared/WorkspaceUi'
export function KitchenNavigation() {
  return (
    <LocalNavigation
      links={[
        { to: '/kitchen', label: 'Bahan', end: true },
        { to: '/kitchen/recipes', label: 'Menu & resep' },
        { to: '/kitchen/usage', label: 'Pemakaian' },
        { to: '/kitchen/orders', label: 'Pesanan' },
        { to: '/kitchen/suppliers', label: 'Pemasok' },
        { to: '/kitchen/history', label: 'Riwayat stok' },
      ]}
    />
  )
}
