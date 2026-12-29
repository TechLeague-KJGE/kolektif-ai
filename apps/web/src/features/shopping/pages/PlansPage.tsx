import { WorkspaceView, ScreenHeading, EmptyState, Badge } from '@/components/shared/WorkspaceUi'
import { LinkButton } from '@/components/shared/LinkButton'
import { formatCurrency } from '@/lib/format'

export const planStatusNames = {
  draft: 'Draf',
  approved: 'Disetujui',
  rejected: 'Ditolak',
  partial: 'Diterima sebagian',
  completed: 'Selesai',
}
export function PlansPage() {
  return (
    <WorkspaceView>
      {(data) => (
        <>
          <ScreenHeading
            title="Rencana belanja"
            description="Tinjau jumlah, biaya, dan waktu tiba sebelum memutuskan."
            action={<LinkButton to="/shopping/new">+ Buat manual</LinkButton>}
          />
          <div className="mb-5 flex flex-wrap gap-3">
            <LinkButton to="/ai-agent/recommendations" variant="secondary">
              Buat dengan Taki
            </LinkButton>
            <LinkButton to="/receiving" variant="ghost">
              Lihat barang datang
            </LinkButton>
          </div>
          {data.plans.length ? (
            <div className="grid gap-5 lg:grid-cols-2">
              {data.plans.map((plan) => (
                <article key={plan.id} className="takita-panel">
                  <div className="flex flex-wrap gap-2">
                    <Badge
                      tone={
                        plan.status === 'draft'
                          ? 'warning'
                          : plan.status === 'rejected'
                            ? 'danger'
                            : 'success'
                      }
                    >
                      {planStatusNames[plan.status]}
                    </Badge>
                    <Badge>Versi {plan.version}</Badge>
                  </div>
                  <h2 className="my-4 text-xl">
                    Belanja {plan.days} hari · {plan.lines.length} bahan
                  </h2>
                  <p className="text-sm text-muted-ink">
                    Mulai {plan.start} · {plan.supplier}
                  </p>
                  <p className="my-4 text-2xl font-bold">{formatCurrency(plan.total)}</p>
                  <p className="mb-4 break-all text-xs text-muted-ink">{plan.id}</p>
                  <LinkButton to={`/shopping/${plan.id}`} variant="secondary">
                    Buka rincian rencana
                  </LinkButton>
                </article>
              ))}
            </div>
          ) : (
            <EmptyState
              title="Belum ada rencana belanja"
              action={<LinkButton to="/ai-agent/recommendations">Buat dengan Taki</LinkButton>}
            >
              Mulai dari kebutuhan stok atau isi rencana secara manual.
            </EmptyState>
          )}
        </>
      )}
    </WorkspaceView>
  )
}
