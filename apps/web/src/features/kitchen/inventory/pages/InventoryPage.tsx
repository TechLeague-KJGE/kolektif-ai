import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  WorkspaceView,
  ScreenHeading,
  Badge,
  EmptyState,
  DataTable,
} from '@/components/shared/WorkspaceUi'
import { EditorForm } from '@/components/shared/EditorForm'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { LinkButton } from '@/components/shared/LinkButton'
import { KitchenNavigation } from '../../components/KitchenNavigation'
import { useWorkspaceCommand } from '@/features/businesses/hooks/useWorkspace'
import { stockStatus } from '@/features/businesses/lib/workspace'
import type { Ingredient, Workspace } from '@/features/businesses/schemas'
import { IngredientIcon } from '@/components/shared/IngredientIcon'
import { TakiTip } from '@/components/shared/TakiTip'

export function InventoryPage() {
  return <WorkspaceView>{(data) => <InventoryContent data={data} />}</WorkspaceView>
}
function InventoryContent({ data }: { data: Workspace }) {
  const [params] = useSearchParams()
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState(params.get('status') ?? 'all')
  const [editing, setEditing] = useState<string | null>(params.get('ingredient'))
  const command = useWorkspaceCommand()
  const current = data.ingredients.find((i) => i.id === editing)
  const items = data.ingredients.filter(
    (i) =>
      i.name.toLowerCase().includes(search.toLowerCase()) &&
      (filter === 'all' || stockStatus(i) !== 'Cukup'),
  )
  return (
    <>
      <ScreenHeading
        title={
          editing
            ? current
              ? `Ubah stok ${current.name.toLowerCase()}`
              : 'Tambah bahan'
            : 'Persediaan bahan'
        }
        description={
          editing
            ? 'Catat jumlah bahan yang tersedia saat ini.'
            : 'Kenali persediaan hari ini sebelum menyusun belanja.'
        }
        action={
          !editing && (
            <Button data-tour="stock-add" onClick={() => setEditing('new')}>
              Tambah bahan
            </Button>
          )
        }
      />
      {editing && (
        <div className="figma-form-layout mb-6">
          <section className="takita-panel">
            <EditorForm
              submitLabel={current ? 'Simpan stok' : 'Simpan bahan'}
              key={editing}
              fields={[
                { name: 'name', label: 'Nama bahan', value: current?.name },
                {
                  name: 'unit',
                  label: 'Satuan',
                  type: 'select',
                  value: current?.unit ?? 'kg',
                  options: ['kg', 'liter', 'buah'].map((value) => ({ value, label: value })),
                  hint: current
                    ? 'Satuan bahan tercatat tidak dapat diubah.'
                    : 'Gunakan satuan yang sama untuk pemakaian dan penerimaan.',
                },
                {
                  name: 'stock',
                  label: current ? 'Stok hasil cek fisik' : 'Stok awal',
                  type: 'number',
                  step: 0.001,
                  value: current?.stock ?? 0,
                },
                {
                  name: 'daily',
                  label: 'Pemakaian per hari',
                  type: 'number',
                  step: 0.001,
                  value: current?.daily ?? 0,
                },
                {
                  name: 'reserve',
                  label: 'Cadangan belanja',
                  type: 'number',
                  step: 0.001,
                  value: current?.reserve ?? 0,
                },
                {
                  name: 'minimum',
                  label: 'Batas minimum pengingat',
                  type: 'number',
                  step: 0.001,
                  value: current?.minimum ?? 0,
                },
                {
                  name: 'capacity',
                  label: 'Kapasitas penyimpanan',
                  type: 'number',
                  step: 0.001,
                  min: 0.001,
                  value: current?.capacity ?? 20,
                },
                {
                  name: 'shelfDays',
                  label: 'Daya simpan (hari)',
                  type: 'number',
                  step: 1,
                  min: 1,
                  max: 365,
                  value: current?.shelfDays ?? 3,
                },
                {
                  name: 'reason',
                  label: 'Alasan pencatatan / koreksi',
                  value: current ? '' : 'Saldo awal',
                  hint: current
                    ? `Saldo sebelumnya ${current.stock} ${current.unit}. Selisih dicatat pada riwayat.`
                    : '',
                },
              ]}
              onCancel={() => setEditing(null)}
              onSave={async (v) => {
                await command.mutateAsync({
                  type: 'ingredient',
                  ingredient: {
                    id: current?.id ?? crypto.randomUUID(),
                    name: v.name.trim(),
                    unit: v.unit as Ingredient['unit'],
                    stock: Number(v.stock),
                    daily: Number(v.daily),
                    reserve: Number(v.reserve),
                    minimum: Number(v.minimum),
                    capacity: Number(v.capacity),
                    shelfDays: Number(v.shelfDays),
                    alerts: current?.alerts ?? true,
                  },
                  reason: v.reason,
                })
                setEditing(null)
              }}
            />
            {current && (
              <div className="mt-5 flex flex-wrap gap-2">
                <LinkButton to={`/kitchen/usage?ingredient=${current.id}`} variant="ghost">
                  Catat pemakaian / kerusakan
                </LinkButton>
                <LinkButton to={`/kitchen/history?ingredient=${current.id}`} variant="ghost">
                  Riwayat bahan
                </LinkButton>
                <LinkButton to="/notifications/rules" variant="ghost">
                  Atur pengingat
                </LinkButton>
              </div>
            )}
          </section>
          <TakiTip vertical title="Tips dari Taki">
            {current && current.daily > 0
              ? `Stok ${current.stock.toLocaleString('id-ID')} ${current.unit} cukup sekitar ${(current.stock / current.daily).toLocaleString('id-ID', { maximumFractionDigits: 1 })} hari untuk pemakaian rutin. `
              : ''}
            Pakai satuan yang sama untuk stok dan pemakaian agar jumlah belanja mudah dihitung.
          </TakiTip>
        </div>
      )}
      {!editing && (
        <>
          <section className="takita-panel" data-tour="stock-list">
            <details
              data-tour="stock-filter"
              className="mb-3"
              open={filter !== 'all' || search !== '' || undefined}
            >
              <summary className="cursor-pointer py-2 text-xs font-bold text-link">
                Cari & saring bahan
              </summary>
              <div className="mb-5 mt-3 grid gap-3 sm:grid-cols-[1fr_200px]">
                <label className="text-sm font-bold">
                  Cari bahan
                  <Input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="mt-2"
                    placeholder="Misalnya ayam"
                  />
                </label>
                <label className="text-sm font-bold">
                  Status
                  <select
                    className="takita-select mt-2"
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                  >
                    <option value="all">Semua bahan</option>
                    <option value="low">Menipis / habis</option>
                  </select>
                </label>
              </div>
            </details>
            {items.length ? (
              <DataTable
                mobileCards
                caption="Persediaan usaha aktif"
                headers={['Bahan', 'Stok', 'Pemakaian / hari', 'Cukup untuk', 'Status', 'Tindakan']}
              >
                {items.map((item) => (
                  <tr key={item.id}>
                    <td className="takita-cell font-bold">
                      <span className="flex items-center gap-3">
                        <IngredientIcon name={item.name} />
                        {item.name}
                      </span>
                    </td>
                    <td className="takita-cell">
                      {item.stock.toLocaleString('id-ID')} {item.unit}
                    </td>
                    <td className="takita-cell">
                      {item.daily.toLocaleString('id-ID')} {item.unit}
                    </td>
                    <td className="takita-cell">
                      {item.daily > 0
                        ? `±${(item.stock / item.daily).toLocaleString('id-ID', { maximumFractionDigits: 1 })} hari`
                        : 'Belum bisa dihitung'}
                    </td>
                    <td className="takita-cell">
                      <Badge tone={stockStatus(item) === 'Cukup' ? 'neutral' : 'attention'}>
                        {stockStatus(item)}
                      </Badge>
                    </td>
                    <td className="takita-cell">
                      <Button
                        variant="ghost"
                        className="min-h-11 bg-blue-soft px-3 py-2 text-sm"
                        aria-label={`Ubah ${item.name}`}
                        onClick={() => setEditing(item.id)}
                      >
                        Ubah
                      </Button>
                    </td>
                  </tr>
                ))}
              </DataTable>
            ) : (
              <EmptyState
                title={
                  data.ingredients.length ? 'Tidak ada bahan yang cocok' : 'Dapur masih kosong'
                }
                action={<Button onClick={() => setEditing('new')}>Tambah bahan</Button>}
              >
                Catat stok dan pemakaian rutin untuk mulai merencanakan kebutuhan.
              </EmptyState>
            )}
          </section>
          <div className="mt-5 flex flex-col items-stretch gap-5 sm:flex-row sm:items-center">
            <div className="flex-1">
              <TakiTip>
                Perkiraan hari hanya memakai rutinitas. Periksa juga pesanan pelanggan dan kiriman
                yang masih ditunggu.
              </TakiTip>
            </div>
            <LinkButton to="/ai-agent/recommendations">Lihat rencana belanja</LinkButton>
          </div>
          <div className="mt-6">
            <KitchenNavigation />
          </div>
        </>
      )}
    </>
  )
}
