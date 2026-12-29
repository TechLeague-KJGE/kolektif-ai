import { useNavigate } from 'react-router-dom'
import { EditorForm, type EditorField } from '@/components/shared/EditorForm'
import { Notice } from '@/components/shared/WorkspaceUi'
import { useWorkspaceCommand } from '@/features/businesses/hooks/useWorkspace'
import type { Quote, ShoppingPlan, Workspace } from '@/features/businesses/schemas'

export function PlanForm({
  data,
  plan,
  quote,
  onCancel,
}: {
  data: Workspace
  plan?: ShoppingPlan
  quote?: Quote
  onCancel?: () => void
}) {
  const command = useWorkspaceCommand()
  const navigate = useNavigate()
  const fields: EditorField[] = [
    { name: 'start', label: 'Mulai kebutuhan', type: 'date', value: plan?.start ?? '2026-12-25' },
    {
      name: 'days',
      label: 'Lama kebutuhan (hari)',
      type: 'number',
      step: 1,
      min: 1,
      max: 7,
      value: plan?.days ?? 3,
    },
    {
      name: 'supplier',
      label: 'Pemasok untuk kiriman ini',
      value: plan?.supplier ?? quote?.supplier ?? '',
    },
    {
      name: 'arrival',
      label: 'Waktu tiba yang dikonfirmasi',
      type: 'datetime-local',
      value: plan?.arrival ?? quote?.arrival ?? '',
      hint: 'Latihan memakai awal produksi pukul 08.00 pada hari mulai.',
    },
    {
      name: 'shipping',
      label: 'Ongkir sekali per kiriman (Rp)',
      type: 'number',
      step: 1,
      value: plan?.shipping ?? quote?.shipping ?? '',
      hint: 'Nol hanya jika gratis telah dikonfirmasi.',
    },
    ...data.ingredients.flatMap((i) => {
      const line = plan?.lines.find((l) => l.ingredientId === i.id)
      return [
        {
          name: `qty-${i.id}`,
          label: `${i.name} · jumlah beli (${i.unit})`,
          type: 'number' as const,
          step: 0.001,
          optional: true,
          value: line?.quantity ?? '',
          hint: `Stok ${i.stock} ${i.unit}. Kosongkan bila tidak dibeli.`,
        },
        {
          name: `price-${i.id}`,
          label: `${i.name} · harga/${i.unit} (Rp)`,
          type: 'number' as const,
          step: 1,
          min: 1,
          optional: true,
          value: line?.price ?? (quote?.ingredientId === i.id ? quote.price : ''),
        },
      ]
    }),
  ]
  return (
    <div className="space-y-5">
      <Notice>
        Rencana manual untuk satu pemasok dan satu jadwal kiriman. Masukkan jumlah serta harga yang
        sudah kamu konfirmasi. Hasil pemeriksaan berasal dari layanan simulasi.
      </Notice>
      <EditorForm
        fields={fields}
        onCancel={onCancel}
        submitLabel={plan ? 'Simpan revisi & periksa ulang' : 'Periksa & simpan draf contoh'}
        onSave={async (v) => {
          const lines = data.ingredients
            .filter((i) => Number(v[`qty-${i.id}`]) > 0)
            .map((i) => ({
              ingredientId: i.id,
              quantity: Number(v[`qty-${i.id}`]),
              price: Number(v[`price-${i.id}`]),
            }))
          if (!lines.length) throw new Error('Isi minimal satu bahan dengan jumlah beli positif.')
          if (lines.some((l) => !l.price))
            throw new Error('Lengkapi harga untuk setiap bahan yang dibeli.')
          const id = plan?.id ?? `manual-${crypto.randomUUID()}`
          await command.mutateAsync({
            type: 'plan',
            id,
            version: plan?.version ?? 0,
            input: {
              start: v.start,
              days: Number(v.days),
              supplier: v.supplier,
              arrival: v.arrival,
              shipping: Number(v.shipping),
              lines,
            },
          })
          onCancel?.()
          navigate(`/shopping/${id}`)
        }}
      />
    </div>
  )
}
