import { useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { WorkspaceView, ScreenHeading, EmptyState, Notice } from '@/components/shared/WorkspaceUi'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { LinkButton } from '@/components/shared/LinkButton'
import { KitchenNavigation } from '../../components/KitchenNavigation'
import { useWorkspaceCommand } from '@/features/businesses/hooks/useWorkspace'
import { quantitySchema, type Workspace } from '@/features/businesses/schemas'

const usageSchema = z.object({
  ingredientId: z.string().min(1),
  quantity: quantitySchema.positive('Jumlah harus lebih dari nol.'),
  kind: z.enum(['usage', 'damage']),
  reason: z.string().trim().min(1, 'Isi alasan pencatatan.'),
})
type Values = z.infer<typeof usageSchema>
export function UsagePage() {
  return <WorkspaceView>{(data) => <UsageContent data={data} />}</WorkspaceView>
}
function UsageContent({ data }: { data: Workspace }) {
  const [params] = useSearchParams()
  const [message, setMessage] = useState('')
  const command = useWorkspaceCommand()
  const lock = useRef(false)
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(usageSchema),
    defaultValues: {
      ingredientId: params.get('ingredient') ?? data.ingredients[0]?.id ?? '',
      quantity: 0.5,
      kind: 'usage',
      reason: 'Dipakai memasak',
    },
  })
  const values = useWatch({ control })
  const item = data.ingredients.find((i) => i.id === values.ingredientId)
  const remaining = item
    ? Math.round((item.stock - (Number(values.quantity) || 0)) * 1000) / 1000
    : 0
  return (
    <>
      <ScreenHeading
        title="Catat pemakaian"
        description="Catat bahan yang benar-benar dipakai atau rusak."
      />
      <KitchenNavigation />
      {!data.ingredients.length ? (
        <EmptyState
          title="Belum ada bahan"
          action={<LinkButton to="/kitchen">Tambah bahan</LinkButton>}
        />
      ) : (
        <div className="grid items-start gap-5 lg:grid-cols-[1.4fr_1fr]">
          <section className="takita-panel">
            <form
              noValidate
              onSubmit={handleSubmit(async (v) => {
                if (lock.current) return
                lock.current = true
                setMessage('')
                try {
                  await command.mutateAsync({ type: 'movement', ...v })
                  setMessage('Pemakaian tersimpan. Stok dan riwayat telah diperbarui.')
                } catch {
                  /* Pesan dari mutation ditampilkan di bawah. */
                } finally {
                  lock.current = false
                }
              })}
              className="space-y-5"
            >
              <fieldset disabled={isSubmitting} className="space-y-5">
                <legend className="sr-only">Pemakaian bahan</legend>
                <label className="block text-sm font-bold">
                  Bahan
                  <select {...register('ingredientId')} className="takita-select mt-2">
                    {data.ingredients.map((i) => (
                      <option key={i.id} value={i.id}>
                        {i.name} · {i.unit}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block text-sm font-bold">
                  Jenis pencatatan
                  <select {...register('kind')} className="takita-select mt-2">
                    <option value="usage">Dipakai memasak</option>
                    <option value="damage">Rusak atau terbuang</option>
                  </select>
                </label>
                <div>
                  <label htmlFor="usage-quantity" className="text-sm font-bold">
                    Jumlah ({item?.unit})
                  </label>
                  <Input
                    id="usage-quantity"
                    className="mt-2"
                    type="number"
                    step="0.001"
                    {...register('quantity', { valueAsNumber: true })}
                    aria-invalid={Boolean(errors.quantity)}
                    aria-describedby="usage-quantity-error"
                  />
                  <p id="usage-quantity-error" className="text-sm text-danger">
                    {errors.quantity?.message}
                  </p>
                </div>
                <div>
                  <label htmlFor="usage-reason" className="text-sm font-bold">
                    Alasan
                  </label>
                  <Input
                    id="usage-reason"
                    className="mt-2"
                    {...register('reason')}
                    aria-invalid={Boolean(errors.reason)}
                    aria-describedby="usage-reason-error"
                  />
                  <p id="usage-reason-error" className="text-sm text-danger">
                    {errors.reason?.message}
                  </p>
                </div>
              </fieldset>
              {command.isError && <Notice danger>{command.error.message}</Notice>}
              {message && <Notice>{message}</Notice>}
              <Button type="submit" isLoading={isSubmitting}>
                Simpan pemakaian
              </Button>
            </form>
          </section>
          <aside className="takita-panel">
            <h2 className="text-lg">Pratinjau saldo</h2>
            <p className="mt-4 text-muted-ink">
              {item?.name} · saldo sekarang {item?.stock.toLocaleString('id-ID')} {item?.unit}
            </p>
            <p className="my-5 text-3xl font-bold">
              {remaining.toLocaleString('id-ID')} {item?.unit}
            </p>
            <Notice danger={remaining < 0}>
              {remaining < 0
                ? 'Jumlah keluar melebihi stok. Periksa isian sebelum menyimpan.'
                : 'Saldo berubah setelah pencatatan tersimpan.'}
            </Notice>
            <p className="mt-4 text-xs text-muted-ink">
              Waktu pencatatan mengikuti layanan simulasi: 25 Des 2026, 09.00 WIB.
            </p>
            <LinkButton to="/kitchen/history" variant="ghost" className="mt-4">
              Lihat riwayat
            </LinkButton>
          </aside>
        </div>
      )}
    </>
  )
}
