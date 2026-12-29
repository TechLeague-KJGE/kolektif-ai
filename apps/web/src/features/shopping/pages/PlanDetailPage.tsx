import { useState } from 'react'
import { useParams } from 'react-router-dom'
import {
  WorkspaceView,
  ScreenHeading,
  Badge,
  Notice,
  EmptyState,
  DataTable,
} from '@/components/shared/WorkspaceUi'
import { LinkButton } from '@/components/shared/LinkButton'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { useWorkspaceCommand } from '@/features/businesses/hooks/useWorkspace'
import { availableBudget } from '@/features/businesses/lib/workspace'
import type { Workspace, ShoppingPlan } from '@/features/businesses/schemas'
import { formatCurrency } from '@/lib/format'
import { PlanForm } from '../components/PlanForm'
import { planStatusNames } from './PlansPage'
import { IngredientIcon } from '@/components/shared/IngredientIcon'
import { TakiTip } from '@/components/shared/TakiTip'

export function PlanDetailPage() {
  const { planId } = useParams()
  return (
    <WorkspaceView>
      {(data) => {
        const plan = data.plans.find((p) => p.id === planId)
        return plan ? (
          <PlanContent data={data} plan={plan} />
        ) : (
          <EmptyState
            title="Rencana tidak ditemukan di usaha ini"
            action={<LinkButton to="/shopping">Daftar rencana</LinkButton>}
          >
            Periksa usaha yang aktif atau buka rencana yang tersedia.
          </EmptyState>
        )
      }}
    </WorkspaceView>
  )
}
function PlanContent({ data, plan }: { data: Workspace; plan: ShoppingPlan }) {
  const [editing, setEditing] = useState(false)
  const [decision, setDecision] = useState<'approve' | 'reject' | null>(null)
  const command = useWorkspaceCommand()
  const funds = availableBudget(data)
  const stale = plan.status === 'draft' && plan.revision !== data.revision
  const canApprove = plan.status === 'draft' && !stale && !plan.issues.length
  return (
    <>
      <ScreenHeading
        title={`Belanja untuk ${plan.days} hari`}
        description={`${data.profile.name} · mulai ${plan.start} · ${plan.days} hari`}
        action={
          <LinkButton to="/shopping" variant="secondary">
            Daftar rencana
          </LinkButton>
        }
      />
      <div className="mb-5 flex flex-wrap gap-2">
        <Badge>Versi {plan.version}</Badge>
        <Badge
          tone={
            plan.status === 'rejected' ? 'danger' : plan.status === 'draft' ? 'warning' : 'success'
          }
        >
          {planStatusNames[plan.status]}
        </Badge>
        <Badge>{plan.source === 'agent' ? 'Dari Taki · simulasi' : 'Manual · simulasi'}</Badge>
      </div>
      {editing ? (
        <section className="takita-panel">
          <h2 className="mb-5 text-xl">Revisi versi {plan.version}</h2>
          <PlanForm data={data} plan={plan} onCancel={() => setEditing(false)} />
        </section>
      ) : (
        <div className="figma-two-column">
          <section className="takita-panel min-w-0">
            <h2 className="mb-4 text-xl">Daftar belanja</h2>
            <DataTable
              mobileCards
              caption="Rincian jumlah dan harga belanja"
              headers={['Bahan', 'Jumlah', 'Harga / satuan', 'Subtotal']}
            >
              {plan.lines.map((line) => (
                <tr key={line.ingredientId}>
                  <td className="takita-cell font-bold">
                    <span className="flex items-center gap-3">
                      <IngredientIcon name={line.name} />
                      <span>
                        {line.name}
                        <span className="mt-1 block text-xs font-normal text-muted-ink">
                          Stok {line.stock} {line.unit}
                        </span>
                      </span>
                    </span>
                  </td>
                  <td className="takita-cell">
                    {line.quantity.toLocaleString('id-ID')} {line.unit}
                  </td>
                  <td className="takita-cell">{formatCurrency(line.price)}</td>
                  <td className="takita-cell">
                    {formatCurrency(Math.ceil(line.quantity * line.price))}
                  </td>
                </tr>
              ))}
            </DataTable>
            <details className="mt-5 rounded-control bg-blue-soft p-4">
              <summary className="cursor-pointer font-bold">Lihat dasar perhitungan</summary>
              <ul className="mt-4 space-y-4">
                {plan.lines.map((l) => (
                  <li key={l.ingredientId}>
                    <strong>{l.name}</strong>
                    <p className="mt-1 text-sm">
                      Stok saat dihitung: {l.stock} {l.unit}. Rutin {l.routine}, tambahan pesanan{' '}
                      {l.extra}, cadangan {l.reserve} {l.unit}. Jumlah dipilih {l.quantity} {l.unit}
                      .
                    </p>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-xs">
                Harga dari{' '}
                {plan.source === 'agent' ? 'penawaran pemasok contoh' : 'isian pemilik contoh'}.
                Tidak memakai ramalan sebagai harga pasti.
              </p>
            </details>
            <dl className="mt-5 space-y-3 text-sm">
              <div>
                <dt className="text-muted-ink">Pemasok</dt>
                <dd className="font-bold">{plan.supplier}</dd>
              </div>
              <div>
                <dt className="text-muted-ink">Jadwal tiba · {data.profile.timezone}</dt>
                <dd className="font-bold">{plan.arrival.replace('T', ' ')}</dd>
              </div>
              <div>
                <dt className="text-muted-ink">Nomor rencana</dt>
                <dd className="break-all">{plan.id}</dd>
              </div>
            </dl>
            <LinkButton to="/kitchen" variant="ghost" className="mt-3">
              Periksa stok dapur
            </LinkButton>
          </section>
          <aside className="takita-panel space-y-4">
            <h2 className="text-xl">Ringkasan biaya</h2>
            <div className="flex justify-between gap-3 text-sm">
              <span>Subtotal bahan</span>
              <strong>{formatCurrency(plan.total - plan.shipping)}</strong>
            </div>
            <div className="flex justify-between gap-3 text-sm">
              <span>Ongkir satu kiriman</span>
              <strong>{formatCurrency(plan.shipping)}</strong>
            </div>
            <div className="border-t border-stroke pt-4">
              <p className="text-sm text-muted-ink">Total rencana</p>
              <p className="mt-1 break-words text-3xl font-bold">{formatCurrency(plan.total)}</p>
            </div>
            <p className="text-sm text-muted-ink">
              {funds === null
                ? 'Anggaran belum ditetapkan.'
                : `Dana tersedia sekarang: ${formatCurrency(funds)}.`}
            </p>
            {funds !== null && funds > 0 && (
              <div className="h-2 rounded-full bg-blue-soft" aria-label="Bagian dana untuk rencana">
                <div
                  className="h-full rounded-full bg-action"
                  style={{ width: `${Math.min(100, (plan.total / funds) * 100)}%` }}
                />
              </div>
            )}
            {funds !== null && plan.status === 'draft' && (
              <p
                className={funds < plan.total ? 'font-bold text-danger' : 'font-bold text-success'}
              >
                {funds < plan.total ? 'Kurang ' : 'Perkiraan sisa '}
                {formatCurrency(Math.abs(funds - plan.total))}
              </p>
            )}
            {plan.previousTotal !== null && (
              <Notice>
                Total versi sebelumnya {formatCurrency(plan.previousTotal)}. Perubahan{' '}
                {formatCurrency(plan.total - plan.previousTotal)}.
              </Notice>
            )}
            {stale && (
              <Notice danger>
                Data usaha berubah. Buka revisi dan simpan ulang untuk memeriksa kebutuhan serta
                versi terbaru.
              </Notice>
            )}
            {!!plan.issues.length && (
              <Notice danger>
                <ul className="list-inside list-disc space-y-2">
                  {plan.issues.map((issue) => (
                    <li key={issue}>{issue}</li>
                  ))}
                </ul>
              </Notice>
            )}
            {plan.status === 'draft' && (
              <>
                <Button variant="secondary" className="w-full" onClick={() => setEditing(true)}>
                  Revisi / periksa ulang
                </Button>
                {canApprove && (
                  <Button className="w-full" onClick={() => setDecision('approve')}>
                    Setujui rencana
                  </Button>
                )}
                <Button
                  variant="ghost"
                  className="w-full text-danger"
                  onClick={() => setDecision('reject')}
                >
                  Tolak rencana
                </Button>
              </>
            )}
            {['approved', 'partial'].includes(plan.status) && (
              <>
                <Notice>
                  Rencana disetujui. Hubungi pemasok untuk memesan. Stok bertambah setelah
                  penerimaan dicatat.
                </Notice>
                <LinkButton to={`/receiving?plan=${plan.id}`} className="w-full">
                  Catat barang datang
                </LinkButton>
              </>
            )}
            {plan.status === 'completed' && (
              <LinkButton to="/reports" className="w-full">
                Lihat laporan
              </LinkButton>
            )}
          </aside>
        </div>
      )}
      <div className="mt-5">
        <TakiTip>
          Periksa jumlah, biaya, dan waktu tiba sebelum menyetujui. Stok bertambah setelah barang
          datang dicatat.
        </TakiTip>
      </div>
      {!!plan.decisions.length && (
        <section className="takita-panel mt-5">
          <h2 className="mb-3 text-lg">Riwayat keputusan pemilik</h2>
          {plan.decisions.map((d, index) => (
            <p key={index} className="py-2 text-sm">
              Versi {d.version} · {d.action} · {d.time.replace('T', ' ')} ·{' '}
              {formatCurrency(d.total)}
            </p>
          ))}
        </section>
      )}
      {decision && (
        <ConfirmDialog
          title={decision === 'approve' ? 'Setujui rencana ini?' : 'Tolak rencana ini?'}
          confirmLabel={decision === 'approve' ? 'Ya, setujui' : 'Ya, tolak'}
          onClose={() => setDecision(null)}
          onConfirm={() =>
            command.mutateAsync({ type: 'decision', id: plan.id, version: plan.version, decision })
          }
        >
          <p>
            <strong>{data.profile.name}</strong> · versi {plan.version}
          </p>
          <p>
            Total termasuk ongkir: <strong>{formatCurrency(plan.total)}</strong>.
          </p>
          <p>Jadwal tiba {plan.arrival.replace('T', ' ')}.</p>
          <p>
            {decision === 'approve'
              ? 'Persetujuan tidak menambah stok dan tidak menghubungi pemasok.'
              : 'Draf ditutup dan jejak keputusan tetap disimpan.'}
          </p>
        </ConfirmDialog>
      )}
    </>
  )
}
