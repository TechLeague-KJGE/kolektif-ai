import { WorkspaceView, ScreenHeading, EmptyState, Notice } from '@/components/shared/WorkspaceUi'
import { EditorForm } from '@/components/shared/EditorForm'
import { LinkButton } from '@/components/shared/LinkButton'
import { useWorkspaceCommand } from '@/features/businesses/hooks/useWorkspace'

export function AlertRulesPage() {
  const command = useWorkspaceCommand()
  return (
    <WorkspaceView>
      {(data) => (
        <>
          <ScreenHeading
            title="Batas minimum & pengingat"
            description="Batas minimum memicu peringatan. Cadangan belanja diatur terpisah pada bahan."
            action={
              <LinkButton to="/notifications" variant="secondary">
                Lihat notifikasi
              </LinkButton>
            }
          />
          <div className="mb-5">
            <Notice>
              Pengingat latihan diperiksa selama aplikasi aktif. Pemeriksaan saat web ditutup dan
              saluran pengiriman memerlukan layanan BE.
            </Notice>
          </div>
          {data.ingredients.length ? (
            <div className="grid items-start gap-5 lg:grid-cols-2">
              {data.ingredients.map((item) => (
                <section key={item.id} className="takita-panel">
                  <h2 className="mb-4 text-xl">{item.name}</h2>
                  <p className="mb-4 text-sm text-muted-ink">
                    Stok {item.stock} {item.unit} · cadangan belanja {item.reserve} {item.unit}
                  </p>
                  <EditorForm
                    fields={[
                      {
                        name: 'minimum',
                        label: `Batas minimum (${item.unit})`,
                        type: 'number',
                        step: 0.001,
                        value: item.minimum,
                      },
                      {
                        name: 'enabled',
                        label: 'Pengingat stok',
                        type: 'select',
                        value: item.alerts ? 'yes' : 'no',
                        options: [
                          { value: 'yes', label: 'Aktif' },
                          { value: 'no', label: 'Nonaktif' },
                        ],
                      },
                    ]}
                    submitLabel="Simpan batas"
                    onSave={(v) =>
                      command.mutateAsync({
                        type: 'alert-rule',
                        ingredientId: item.id,
                        minimum: Number(v.minimum),
                        enabled: v.enabled === 'yes',
                      })
                    }
                  />
                </section>
              ))}
            </div>
          ) : (
            <EmptyState
              title="Belum ada bahan untuk diatur"
              action={<LinkButton to="/kitchen">Tambah bahan</LinkButton>}
            />
          )}
        </>
      )}
    </WorkspaceView>
  )
}
