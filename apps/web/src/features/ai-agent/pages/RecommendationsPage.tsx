import { useNavigate, useSearchParams } from 'react-router-dom'
import { WorkspaceView, ScreenHeading, Notice } from '@/components/shared/WorkspaceUi'
import { EditorForm, type EditorField } from '@/components/shared/EditorForm'
import { LinkButton } from '@/components/shared/LinkButton'
import { useWorkspaceCommand } from '@/features/businesses/hooks/useWorkspace'
import { availableBudget } from '@/features/businesses/lib/workspace'
import type { Workspace } from '@/features/businesses/schemas'
import { formatCurrency } from '@/lib/format'
import { AgentNavigation } from '../components/AgentNavigation'

export function RecommendationsPage() {
  return <WorkspaceView>{(data) => <RecommendationsContent data={data} />}</WorkspaceView>
}
function RecommendationsContent({ data }: { data: Workspace }) {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const command = useWorkspaceCommand()
  const orders = data.orders.filter((o) => o.status === 'active')
  const funds = availableBudget(data)
  const fields: EditorField[] = [
    {
      name: 'goal',
      label: 'Tujuan belanja',
      type: 'textarea',
      value: 'Siapkan kebutuhan belanja untuk beberapa hari ke depan.',
      hint: 'Periode dan pesanan mengikuti pilihan terstruktur di bawah.',
    },
    {
      name: 'days',
      label: 'Kebutuhan berapa hari?',
      type: 'number',
      min: 1,
      max: 7,
      step: 1,
      value: 3,
    },
    {
      name: 'scenario',
      label: 'Skenario latihan agen',
      type: 'select',
      value: 'normal',
      options: [
        { value: 'normal', label: 'Hitung kebutuhan' },
        { value: 'clarification', label: 'Minta klarifikasi pesanan' },
        { value: 'failure', label: 'Gangguan layanan AI' },
      ],
    },
    ...orders.map((o) => ({
      name: o.id,
      label: `${o.label} · ${o.portions} porsi · ${o.readyAt.replace('T', ' ')}`,
      type: 'select' as const,
      value: params.get('order') === o.id ? 'yes' : 'no',
      options: [
        { value: 'no', label: 'Tidak dimasukkan' },
        { value: 'yes', label: 'Masukkan sekali berdasarkan ID' },
      ],
    })),
  ]
  return (
    <>
      <ScreenHeading
        title="Rekomendasi Taki"
        description="Pilih periode dan pesanan, lalu periksa hasilnya sebelum mengambil keputusan."
        action={
          <LinkButton to="/shopping/new" variant="secondary">
            Isi manual
          </LinkButton>
        }
      />
      <AgentNavigation />
      <div className="grid items-start gap-5 xl:grid-cols-[1.6fr_1fr]">
        <section className="takita-panel">
          <EditorForm
            fields={fields}
            submitLabel="Jalankan simulasi Taki"
            onSave={async (v) => {
              const id = crypto.randomUUID()
              await command.mutateAsync({
                type: 'run',
                id,
                goal: v.goal,
                days: Number(v.days),
                orderIds: orders.filter((o) => v[o.id] === 'yes').map((o) => o.id),
                scenario: v.scenario as 'normal' | 'clarification' | 'failure',
              })
              navigate(`/ai-agent/runs/${id}`)
            }}
          />
        </section>
        <aside className="takita-panel space-y-4">
          <h2 className="text-xl">Konteks yang dipakai</h2>
          <p>
            {data.profile.name} · {data.profile.market}
          </p>
          <p>
            {data.ingredients.length} bahan · {orders.length} pesanan aktif
          </p>
          <p className="font-bold">
            {funds === null
              ? 'Batas dana belum ditetapkan'
              : `Dana tersedia ${formatCurrency(funds)}`}
          </p>
          <Notice>
            Periode mulai 25 Desember 2026. Layanan contoh memakai stok, pemakaian, cadangan,
            pesanan terpilih, kiriman pasti, dan penawaran. Tidak ada AI sungguhan yang dijalankan.
          </Notice>
          <LinkButton to="/kitchen" variant="ghost">
            Lengkapi dapur
          </LinkButton>
          <LinkButton to="/settings" variant="ghost">
            Atur anggaran
          </LinkButton>
        </aside>
      </div>
    </>
  )
}
