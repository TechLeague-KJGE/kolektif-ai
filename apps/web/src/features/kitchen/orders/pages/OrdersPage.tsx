import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  WorkspaceView,
  ScreenHeading,
  EmptyState,
  Badge,
  Notice,
} from '@/components/shared/WorkspaceUi'
import { EditorForm } from '@/components/shared/EditorForm'
import { Button } from '@/components/ui/button'
import { LinkButton } from '@/components/shared/LinkButton'
import { KitchenNavigation } from '../../components/KitchenNavigation'
import { useWorkspaceCommand } from '@/features/businesses/hooks/useWorkspace'
import type { CustomerOrder, Workspace } from '@/features/businesses/schemas'

export function OrdersPage() {
  return <WorkspaceView>{(data) => <OrdersContent data={data} />}</WorkspaceView>
}
function OrdersContent({ data }: { data: Workspace }) {
  const [params] = useSearchParams()
  const [editing, setEditing] = useState<string | null>(params.has('recipe') ? 'new' : null)
  const [filter, setFilter] = useState('all')
  const command = useWorkspaceCommand()
  const current = data.orders.find((o) => o.id === editing)
  const rows = data.orders.filter((o) => filter === 'all' || o.status === filter)
  const statusNames = { active: 'Aktif', completed: 'Selesai', cancelled: 'Dibatalkan' }
  return (
    <>
      <ScreenHeading
        title="Pesanan pelanggan"
        description="Pesanan tambahan di luar rutinitas harian. Tidak otomatis mengurangi stok."
        action={
          <Button disabled={!data.recipes.length} onClick={() => setEditing('new')}>
            + Tambah pesanan
          </Button>
        }
      />
      <KitchenNavigation />
      {!data.recipes.length && (
        <EmptyState
          title="Buat resep dahulu"
          action={<LinkButton to="/kitchen/recipes">Buka menu & resep</LinkButton>}
        >
          Takaran resep dipakai untuk menghitung kebutuhan tambahan.
        </EmptyState>
      )}
      {editing && !!data.recipes.length && (
        <section className="takita-panel mb-5">
          <h2 className="mb-4 text-xl">{current ? 'Ubah pesanan' : 'Pesanan baru'}</h2>
          <EditorForm
            key={editing}
            fields={[
              {
                name: 'label',
                label: 'Penanda pelanggan / pesanan',
                value: current?.label,
                hint: 'Gunakan data fiktif, misalnya Pesanan A.',
              },
              {
                name: 'recipeId',
                label: 'Menu',
                type: 'select',
                value: current?.recipeId ?? params.get('recipe') ?? data.recipes[0].id,
                options: data.recipes.map((r) => ({ value: r.id, label: r.name })),
              },
              {
                name: 'portions',
                label: 'Porsi tambahan',
                type: 'number',
                step: 1,
                min: 1,
                max: 100000,
                value: current?.portions ?? 50,
              },
              {
                name: 'readyAt',
                label: 'Waktu harus siap (zona usaha)',
                type: 'datetime-local',
                value: current?.readyAt ?? '2026-12-26T11:00',
              },
              {
                name: 'status',
                label: 'Status pesanan',
                type: 'select',
                value: current?.status ?? 'active',
                options: Object.entries(statusNames).map(([value, label]) => ({ value, label })),
              },
            ]}
            onCancel={() => setEditing(null)}
            onSave={async (v) => {
              await command.mutateAsync({
                type: 'order',
                order: {
                  id: current?.id ?? crypto.randomUUID(),
                  label: v.label.trim(),
                  recipeId: v.recipeId,
                  portions: Number(v.portions),
                  readyAt: v.readyAt,
                  status: v.status as CustomerOrder['status'],
                },
              })
              setEditing(null)
            }}
          />
        </section>
      )}
      <label className="mb-5 block max-w-xs text-sm font-bold">
        Filter status
        <select
          className="takita-select mt-2"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="all">Semua status</option>
          {Object.entries(statusNames).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <div className="grid gap-5 md:grid-cols-2">
        {rows.map((order) => (
          <article key={order.id} className="takita-panel">
            <Badge tone={order.status === 'active' ? 'warning' : 'neutral'}>
              {statusNames[order.status]}
            </Badge>
            <h2 className="mt-3 text-xl">{order.label}</h2>
            <p className="my-2">
              {data.recipes.find((r) => r.id === order.recipeId)?.name} ·{' '}
              <strong>{order.portions} porsi</strong>
            </p>
            <p className="text-sm text-muted-ink">
              Siap {order.readyAt.replace('T', ' ')} · {data.profile.timezone}
            </p>
            <details className="my-4 rounded-control bg-blue-soft p-3">
              <summary className="cursor-pointer font-bold">
                Takaran tersimpan & kebutuhan tambahan
              </summary>
              <ul className="mt-3 space-y-2">
                {order.lines.map((l) => {
                  const item = data.ingredients.find((i) => i.id === l.ingredientId)
                  return (
                    <li key={l.ingredientId}>
                      {item?.name}: {l.quantity} × {order.portions} ={' '}
                      {(l.quantity * order.portions).toLocaleString('id-ID')} {item?.unit}
                    </li>
                  )
                })}
              </ul>
            </details>
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" onClick={() => setEditing(order.id)}>
                Ubah pesanan
              </Button>
              {order.status === 'active' && (
                <LinkButton to={`/ai-agent/recommendations?order=${order.id}`} variant="ghost">
                  Hitung rencana
                </LinkButton>
              )}
            </div>
          </article>
        ))}
      </div>
      {!rows.length && (
        <Notice>
          Belum ada pesanan pada status ini. Tambahkan pesanan pelanggan atau ubah filter.
        </Notice>
      )}
    </>
  )
}
