import { useState } from 'react'
import {
  WorkspaceView,
  ScreenHeading,
  EmptyState,
  Badge,
  Notice,
} from '@/components/shared/WorkspaceUi'
import { EditorForm, type EditorField } from '@/components/shared/EditorForm'
import { Button } from '@/components/ui/button'
import { LinkButton } from '@/components/shared/LinkButton'
import { KitchenNavigation } from '../../components/KitchenNavigation'
import { useWorkspaceCommand } from '@/features/businesses/hooks/useWorkspace'
import type { Workspace } from '@/features/businesses/schemas'

export function RecipesPage() {
  return <WorkspaceView>{(data) => <RecipesContent data={data} />}</WorkspaceView>
}
function RecipesContent({ data }: { data: Workspace }) {
  const [editing, setEditing] = useState<string | null>(null)
  const [selected, setSelected] = useState(data.recipes[0]?.id ?? '')
  const command = useWorkspaceCommand()
  const current = data.recipes.find((r) => r.id === editing)
  const fields: EditorField[] = [
    { name: 'name', label: 'Nama menu', value: current?.name },
    ...data.ingredients.map((i) => ({
      name: i.id,
      label: `${i.name} (${i.unit} per porsi)`,
      type: 'number' as const,
      step: 0.001,
      optional: true,
      value: current?.lines.find((l) => l.ingredientId === i.id)?.quantity ?? '',
      hint:
        i.unit === 'kg'
          ? 'Contoh: 70 g = 0,07 kg. Kosongkan untuk melepas bahan.'
          : 'Kosongkan bila tidak digunakan.',
    })),
  ]
  return (
    <>
      <ScreenHeading
        title="Menu & resep"
        description="Takaran per porsi membantu menghitung kebutuhan pesanan."
        action={
          <Button disabled={!data.ingredients.length} onClick={() => setEditing('new')}>
            + Tambah resep
          </Button>
        }
      />
      {!data.ingredients.length && (
        <EmptyState
          title="Tambahkan bahan dahulu"
          action={<LinkButton to="/kitchen">Buka stok dapur</LinkButton>}
        >
          Resep memakai bahan dari dapur usaha ini.
        </EmptyState>
      )}
      {editing && (
        <section className="takita-panel mb-6">
          <h2 className="mb-3 text-xl">{current ? 'Ubah resep' : 'Resep baru'}</h2>
          <div className="mb-5">
            <Notice>
              Resep tidak mengurangi stok. Pesanan yang sudah tercatat mempertahankan takaran saat
              dibuat; periksa kebutuhan lagi bila resep berubah.
            </Notice>
          </div>
          <EditorForm
            key={editing}
            fields={fields}
            onCancel={() => setEditing(null)}
            onSave={async (v) => {
              await command.mutateAsync({
                type: 'recipe',
                recipe: {
                  id: current?.id ?? crypto.randomUUID(),
                  name: v.name.trim(),
                  lines: data.ingredients
                    .filter((i) => Number(v[i.id]) > 0)
                    .map((i) => ({ ingredientId: i.id, quantity: Number(v[i.id]) })),
                },
              })
              setEditing(null)
            }}
          />
        </section>
      )}
      {!editing && !!data.recipes.length && (
        <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.8fr)]">
          <aside className="takita-panel">
            <h2 className="mb-5 text-xl">Menu jualan</h2>
            <div className="space-y-2">
              {data.recipes.map((recipe) => (
                <button
                  key={recipe.id}
                  type="button"
                  aria-pressed={selected === recipe.id}
                  onClick={() => setSelected(recipe.id)}
                  className={`w-full rounded-control p-4 text-left ${selected === recipe.id ? 'bg-blue-soft' : 'hover:bg-canvas'}`}
                >
                  <strong className="block">{recipe.name}</strong>
                  <span className="text-xs text-muted-ink">
                    {recipe.lines.length} bahan per porsi
                  </span>
                </button>
              ))}
            </div>
          </aside>
          {data.recipes
            .filter(
              (r) =>
                r.id === selected ||
                (!data.recipes.some((r) => r.id === selected) && r.id === data.recipes[0]?.id),
            )
            .map((recipe) => (
              <article className="takita-panel" key={recipe.id}>
                <Badge>{recipe.lines.length} bahan · 1 porsi</Badge>
                <h2 className="my-4 text-xl">{recipe.name}</h2>
                <ul className="mb-5 space-y-2">
                  {recipe.lines.map((line) => {
                    const item = data.ingredients.find((i) => i.id === line.ingredientId)
                    return (
                      <li
                        key={line.ingredientId}
                        className="flex justify-between gap-3 border-b border-stroke pb-2"
                      >
                        <span>{item?.name}</span>
                        <strong>
                          {line.quantity.toLocaleString('id-ID')} {item?.unit}
                        </strong>
                      </li>
                    )
                  })}
                </ul>
                <div className="flex flex-wrap gap-3">
                  <Button variant="secondary" onClick={() => setEditing(recipe.id)}>
                    Ubah resep
                  </Button>
                  <LinkButton to={`/kitchen/orders?recipe=${recipe.id}`} variant="ghost">
                    Buat pesanan
                  </LinkButton>
                </div>
              </article>
            ))}
        </div>
      )}
      {!data.recipes.length && !!data.ingredients.length && !editing && (
        <EmptyState
          title="Belum ada resep"
          action={<Button onClick={() => setEditing('new')}>Tambah resep</Button>}
        >
          Mulai dari menu yang paling sering dipesan.
        </EmptyState>
      )}
      <div className="mt-6">
        <KitchenNavigation />
      </div>
    </>
  )
}
