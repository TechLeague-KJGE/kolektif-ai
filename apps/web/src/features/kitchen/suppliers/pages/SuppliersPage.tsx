import { useState } from 'react'
import { WorkspaceView, ScreenHeading, EmptyState, Badge } from '@/components/shared/WorkspaceUi'
import { EditorForm } from '@/components/shared/EditorForm'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { LinkButton } from '@/components/shared/LinkButton'
import { KitchenNavigation } from '../../components/KitchenNavigation'
import { useWorkspaceCommand } from '@/features/businesses/hooks/useWorkspace'
import type { Workspace } from '@/features/businesses/schemas'
import { formatCurrency } from '@/lib/format'

export function SuppliersPage() {
  return <WorkspaceView>{(data) => <SuppliersContent data={data} />}</WorkspaceView>
}
function SuppliersContent({ data }: { data: Workspace }) {
  const [editing, setEditing] = useState<string | null>(null)
  const [ingredientId, setIngredientId] = useState(data.ingredients[0]?.id ?? '')
  const [quantity, setQuantity] = useState('2.5')
  const command = useWorkspaceCommand()
  const current = data.quotes.find((q) => q.id === editing)
  const item = data.ingredients.find((i) => i.id === ingredientId)
  return (
    <>
      <ScreenHeading
        title="Pemasok & penawaran"
        description="Bandingkan jumlah yang sama, termasuk ongkir dan waktu tiba."
        action={
          <Button disabled={!data.ingredients.length} onClick={() => setEditing('new')}>
            + Tambah pemasok / penawaran
          </Button>
        }
      />
      <KitchenNavigation />
      {editing && (
        <section className="takita-panel mb-5">
          <h2 className="mb-4 text-xl">{current ? 'Ubah penawaran' : 'Penawaran baru'}</h2>
          <EditorForm
            key={editing}
            fields={[
              { name: 'supplier', label: 'Nama pemasok', value: current?.supplier },
              {
                name: 'ingredientId',
                label: 'Bahan',
                type: 'select',
                value: current?.ingredientId ?? ingredientId,
                options: data.ingredients.map((i) => ({
                  value: i.id,
                  label: `${i.name} (${i.unit})`,
                })),
              },
              {
                name: 'price',
                label: 'Harga per satuan (Rp)',
                type: 'number',
                min: 1,
                step: 1,
                value: current?.price,
              },
              {
                name: 'shipping',
                label: 'Ongkir per kiriman (Rp)',
                type: 'number',
                step: 1,
                optional: true,
                value: current?.shipping ?? '',
                hint: 'Kosong: belum diketahui. Nol: gratis sudah dikonfirmasi.',
              },
              {
                name: 'arrival',
                label: 'Perkiraan tiba (zona usaha)',
                type: 'datetime-local',
                optional: true,
                value: current?.arrival ?? '',
                hint: 'Kosong berarti waktu belum pasti.',
              },
              {
                name: 'validUntil',
                label: 'Penawaran berlaku sampai',
                type: 'datetime-local',
                value: current?.validUntil ?? '2026-12-25T23:59',
              },
            ]}
            onCancel={() => setEditing(null)}
            onSave={async (v) => {
              await command.mutateAsync({
                type: 'quote',
                quote: {
                  id: current?.id ?? crypto.randomUUID(),
                  supplier: v.supplier.trim(),
                  ingredientId: v.ingredientId,
                  price: Number(v.price),
                  shipping: v.shipping === '' ? null : Number(v.shipping),
                  arrival: v.arrival || null,
                  validUntil: v.validUntil,
                },
              })
              setEditing(null)
            }}
          />
        </section>
      )}
      {!data.ingredients.length ? (
        <EmptyState
          title="Catat bahan dahulu"
          action={<LinkButton to="/kitchen">Buka dapur</LinkButton>}
        />
      ) : (
        <>
          <div className="takita-panel mb-5 grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-bold">
              Bahan
              <select
                value={ingredientId}
                onChange={(e) => setIngredientId(e.target.value)}
                className="takita-select mt-2"
              >
                {data.ingredients.map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm font-bold">
              Jumlah pembanding ({item?.unit})
              <Input
                className="mt-2"
                type="number"
                min="0.001"
                step="0.001"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
              />
            </label>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            {data.quotes
              .filter((q) => q.ingredientId === ingredientId)
              .map((quote) => (
                <article key={quote.id} className="takita-panel">
                  <Badge
                    tone={
                      quote.validUntil < '2026-12-25T06:00' ||
                      !quote.arrival ||
                      quote.shipping === null
                        ? 'warning'
                        : 'success'
                    }
                  >
                    {quote.validUntil < '2026-12-25T06:00'
                      ? 'Kedaluwarsa'
                      : !quote.arrival || quote.shipping === null
                        ? 'Perlu konfirmasi'
                        : 'Penawaran lengkap'}
                  </Badge>
                  <h2 className="mt-4 text-xl">{quote.supplier}</h2>
                  <p className="my-3 text-2xl font-bold">
                    {formatCurrency(quote.price)}
                    <span className="text-sm font-normal">/{item?.unit}</span>
                  </p>
                  <dl className="space-y-2 text-sm">
                    <div>
                      <dt className="text-muted-ink">Ongkir / kiriman</dt>
                      <dd>
                        {quote.shipping === null
                          ? 'Belum diketahui'
                          : formatCurrency(quote.shipping)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-muted-ink">Perkiraan tiba</dt>
                      <dd>{quote.arrival?.replace('T', ' ') ?? 'Belum dikonfirmasi'}</dd>
                    </div>
                    <div>
                      <dt className="text-muted-ink">Berlaku sampai</dt>
                      <dd>{quote.validUntil.replace('T', ' ')}</dd>
                    </div>
                  </dl>
                  <p className="my-4 rounded-control bg-blue-soft p-3 font-bold">
                    Total{' '}
                    {Number(quantity) > 0 && quote.shipping !== null
                      ? formatCurrency(Math.ceil(quote.price * Number(quantity)) + quote.shipping)
                      : 'belum dapat dihitung'}
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <Button variant="secondary" onClick={() => setEditing(quote.id)}>
                      Ubah
                    </Button>
                    <LinkButton to={`/shopping/new?quote=${quote.id}`} variant="ghost">
                      Pakai di rencana manual
                    </LinkButton>
                  </div>
                </article>
              ))}
          </div>
          {!data.quotes.some((q) => q.ingredientId === ingredientId) && (
            <EmptyState
              title="Belum ada penawaran bahan ini"
              action={<Button onClick={() => setEditing('new')}>Tambah penawaran</Button>}
            />
          )}
        </>
      )}
    </>
  )
}
