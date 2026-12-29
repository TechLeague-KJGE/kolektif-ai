import { useParams } from 'react-router-dom'
import {
  WorkspaceView,
  ScreenHeading,
  Notice,
  Badge,
  EmptyState,
} from '@/components/shared/WorkspaceUi'
import { EditorForm } from '@/components/shared/EditorForm'
import { LinkButton } from '@/components/shared/LinkButton'
import { Button } from '@/components/ui/button'
import { useWorkspaceCommand } from '@/features/businesses/hooks/useWorkspace'
import type { AgentRun, Workspace } from '@/features/businesses/schemas'
import { formatCurrency } from '@/lib/format'
import { AgentNavigation } from '../components/AgentNavigation'

export const runStatusNames = {
  clarification: 'Perlu jawaban',
  running: 'Sedang memeriksa',
  completed: 'Selesai',
  failed: 'Terganggu',
}
export function AgentRunPage() {
  const { runId } = useParams()
  return (
    <WorkspaceView>
      {(data) => {
        const run = data.runs.find((r) => r.id === runId)
        return run ? (
          <RunContent data={data} run={run} />
        ) : (
          <EmptyState
            title="Proses tidak ditemukan di usaha ini"
            action={<LinkButton to="/ai-agent/activity">Lihat aktivitas</LinkButton>}
          />
        )
      }}
    </WorkspaceView>
  )
}
function RunContent({ data, run }: { data: Workspace; run: AgentRun }) {
  const command = useWorkspaceCommand()
  const plan = data.plans.find((p) => p.id === run.planId)
  return (
    <>
      <ScreenHeading title="Pemeriksaan Taki" description={run.goal} />
      <AgentNavigation />
      <section className="takita-panel mb-5">
        <Badge
          tone={
            run.status === 'failed' ? 'danger' : run.status === 'completed' ? 'success' : 'warning'
          }
        >
          {runStatusNames[run.status]}
        </Badge>
        <p className="my-3 break-all text-xs text-muted-ink">
          Proses {run.id} · {run.time.replace('T', ' ')}
        </p>
        <Notice danger={run.status === 'failed'}>{run.step}</Notice>
        {command.isError && (
          <div className="mt-3">
            <Notice danger>{command.error.message}</Notice>
          </div>
        )}
        {run.status === 'clarification' && (
          <div className="mt-5">
            <h2 className="mb-4 text-lg">{run.question}</h2>
            <EditorForm
              fields={data.orders
                .filter((o) => o.status === 'active')
                .map((o) => ({
                  name: o.id,
                  label: `${o.label} · ${o.portions} porsi`,
                  type: 'select',
                  value: run.orderIds.includes(o.id) ? 'yes' : 'no',
                  options: [
                    { value: 'no', label: 'Tidak dimasukkan' },
                    { value: 'yes', label: 'Gunakan pesanan tercatat sekali' },
                  ],
                }))}
              submitLabel="Lanjutkan proses yang sama"
              onSave={(v) =>
                command.mutateAsync({
                  type: 'continue-run',
                  id: run.id,
                  orderIds: data.orders.filter((o) => v[o.id] === 'yes').map((o) => o.id),
                })
              }
            />
            {!data.orders.length && (
              <p className="mt-3 text-sm text-muted-ink">
                Belum ada pesanan. Lanjutkan dengan kebutuhan rutin, atau buat pesanan dahulu.
              </p>
            )}
            <LinkButton to="/kitchen/orders" variant="ghost" className="mt-3">
              Buka pesanan pelanggan
            </LinkButton>
          </div>
        )}
        {run.status === 'running' && (
          <div className="mt-5 space-y-4">
            <p className="text-sm text-muted-ink">
              Progres sengaja ditahan agar tampilan proses dapat ditinjau. Tombol berikut
              menyelesaikan proses contoh dengan nomor yang sama.
            </p>
            <Button
              isLoading={command.isPending}
              onClick={() => command.mutate({ type: 'finish-run', id: run.id })}
            >
              Cek status / tampilkan hasil simulasi
            </Button>
          </div>
        )}
        {run.status === 'failed' && (
          <div className="mt-5 flex flex-wrap gap-3">
            <LinkButton to="/shopping/new">Buat manual</LinkButton>
            <LinkButton to="/ai-agent/recommendations" variant="secondary">
              Ubah batasan / mulai tugas baru
            </LinkButton>
          </div>
        )}
      </section>
      {run.status === 'completed' && plan && (
        <>
          <div className="mb-5 grid gap-5 lg:grid-cols-3">
            <article className="takita-panel">
              <Badge tone={plan.issues.length ? 'warning' : 'success'}>
                {plan.issues.length ? 'Terkendala' : 'Layak pada simulasi'}
              </Badge>
              <h2 className="my-4 text-xl">Beli sekarang</h2>
              <p className="text-2xl font-bold">{formatCurrency(plan.total)}</p>
              <p className="my-3 text-sm text-muted-ink">
                1 kiriman · tiba {plan.arrival.replace('T', ' ')} · termasuk ongkir{' '}
                {formatCurrency(plan.shipping)}
              </p>
              {plan.issues.map((issue) => (
                <p key={issue} className="my-2 text-sm text-danger">
                  {issue}
                </p>
              ))}
              <LinkButton to={`/shopping/${plan.id}`} className="mt-3">
                Tinjau draf
              </LinkButton>
            </article>
            <article className="takita-panel">
              <Badge tone="warning">Belum dapat dibandingkan</Badge>
              <h2 className="my-4 text-xl">Beli bertahap</h2>
              <p className="text-muted-ink">
                Perlu penawaran untuk kiriman kedua, biaya kirim, dan jadwal yang memenuhi kebutuhan
                produksi.
              </p>
              <LinkButton to="/kitchen/suppliers" variant="ghost" className="mt-4">
                Lengkapi penawaran
              </LinkButton>
            </article>
            <article className="takita-panel">
              <Badge tone="warning">Perlu pemeriksaan jadwal</Badge>
              <h2 className="my-4 text-xl">Tunggu</h2>
              <p className="text-muted-ink">
                Kebutuhan belum tertutup stok. Simulator belum menghitung kelayakan menunda tiap
                waktu produksi; jangan gunakan penurunan harga sebagai jaminan.
              </p>
              <LinkButton to="/kitchen" variant="ghost" className="mt-4">
                Periksa kebutuhan dapur
              </LinkButton>
            </article>
          </div>
          <section className="takita-panel">
            <h2 className="mb-4 text-xl">Rincian kebutuhan bersih</h2>
            <ul className="space-y-3">
              {plan.lines.map((l) => (
                <li key={l.ingredientId}>
                  <strong>
                    {l.name}: {l.quantity.toLocaleString('id-ID')} {l.unit}
                  </strong>
                  <p className="text-sm text-muted-ink">
                    Rutin {l.routine} + pesanan {l.extra} + cadangan {l.reserve} − stok {l.stock};
                    kiriman tepat waktu ikut diperhitungkan bila ada.
                  </p>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm text-muted-ink">
              Persetujuan dilakukan terpisah pada rincian draf.
            </p>
          </section>
        </>
      )}
      <div className="mt-5 flex flex-wrap gap-3">
        <LinkButton to="/ai-agent/activity" variant="secondary">
          Lihat aktivitas
        </LinkButton>
        <LinkButton to="/shopping/new" variant="ghost">
          Isi manual
        </LinkButton>
      </div>
    </>
  )
}
