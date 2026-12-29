import { useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  WorkspaceView,
  ScreenHeading,
  Badge,
  EmptyState,
  Notice,
  DataTable,
} from '@/components/shared/WorkspaceUi'
import { LinkButton } from '@/components/shared/LinkButton'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useWorkspaceCommand } from '@/features/businesses/hooks/useWorkspace'
import {
  moneySchema,
  quantitySchema,
  type ShoppingPlan,
  type Workspace,
} from '@/features/businesses/schemas'
import { formatCurrency } from '@/lib/format'
import { IngredientIcon } from '@/components/shared/IngredientIcon'
import { TakiTip } from '@/components/shared/TakiTip'
import { availableBudget } from '@/features/businesses/lib/workspace'
import taki from '@/assets/takita/mascot/taki-daftar.png'

const receiptInput = z
  .object({
    time: z.string().min(1, 'Isi tanggal dan waktu tiba.'),
    shipping: moneySchema,
    lines: z.array(
      z.object({
        ingredientId: z.string(),
        quantity: quantitySchema,
        price: moneySchema.positive(),
      }),
    ),
  })
  .refine((v) => v.lines.some((l) => l.quantity > 0), {
    message: 'Isi minimal satu jumlah positif.',
    path: ['lines'],
  })
type ReceiptValues = z.infer<typeof receiptInput>
export function ReceivingPage() {
  return <WorkspaceView>{(data) => <ReceivingContent data={data} />}</WorkspaceView>
}
function ReceivingContent({ data }: { data: Workspace }) {
  const [params, setParams] = useSearchParams()
  const [receiptId, setReceiptId] = useState('')
  const plans = data.plans.filter((p) => ['approved', 'partial'].includes(p.status))
  const selected = plans.find((p) => p.id === params.get('plan'))
  const receipt = data.receipts.find((r) => r.id === receiptId)
  if (receipt)
    return (
      <section className="takita-panel mx-auto max-w-[844px] py-10 text-center sm:p-10">
        <img src={taki} alt="" className="mx-auto mb-7 size-48 object-contain" />
        <ScreenHeading
          title="Belanja berhasil dicatat!"
          description={`Pengeluaran ${formatCurrency(receipt.total)} sudah dicatat dan stok dapur diperbarui.`}
        />
        <div className="my-8 rounded-control bg-canvas p-4">
          {receipt.lines.map((line) => (
            <div key={line.ingredientId} className="flex flex-wrap items-center gap-3 py-3 text-sm">
              <IngredientIcon name={line.name} />
              <strong className="flex-1 text-left">{line.name}</strong>
              <span>
                Ditambah {line.quantity.toLocaleString('id-ID')} {line.unit}
              </span>
              <strong className="ml-4">
                Stok{' '}
                {data.ingredients
                  .find((i) => i.id === line.ingredientId)
                  ?.stock.toLocaleString('id-ID')}{' '}
                {line.unit}
              </strong>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          <LinkButton to="/kitchen" variant="secondary">
            Lihat stok terbaru
          </LinkButton>
          <LinkButton to="/history">Lihat riwayat</LinkButton>
          {plans.some((p) => p.id === receipt.planId) && (
            <Button variant="ghost" onClick={() => setReceiptId('')}>
              Catat sisa kiriman
            </Button>
          )}
        </div>
      </section>
    )
  return (
    <>
      <ScreenHeading
        title={selected ? 'Catat belanja hari ini' : 'Barang datang'}
        description="Catat hanya bahan yang sudah tiba. Kiriman sebagian dapat dilanjutkan nanti."
        action={
          <LinkButton to="/reports" variant="secondary">
            Lihat laporan
          </LinkButton>
        }
      />
      {selected ? (
        <ReceiptForm
          key={`${selected.id}-${data.receipts.length}`}
          data={data}
          plan={selected}
          onSuccess={setReceiptId}
          onBack={() => setParams({})}
        />
      ) : plans.length ? (
        <div className="grid gap-5 md:grid-cols-2">
          {plans.map((plan) => (
            <article key={plan.id} className="takita-panel">
              <Badge tone="success">
                {plan.status === 'partial' ? 'Diterima sebagian' : 'Menunggu kiriman'}
              </Badge>
              <h2 className="my-4 text-xl">{plan.supplier}</h2>
              <p className="text-sm text-muted-ink">
                Rencana {plan.start} · tiba {plan.arrival.replace('T', ' ')}
              </p>
              <ul className="my-5 space-y-2">
                {plan.lines.map((l) => (
                  <li key={l.ingredientId}>
                    {l.name}: menunggu{' '}
                    <strong>
                      {(Math.round((l.quantity - l.received) * 1000) / 1000).toLocaleString(
                        'id-ID',
                      )}{' '}
                      {l.unit}
                    </strong>{' '}
                    <span className="text-sm text-muted-ink">(diterima {l.received})</span>
                  </li>
                ))}
              </ul>
              <Button
                onClick={() => {
                  setReceiptId('')
                  setParams({ plan: plan.id })
                }}
              >
                Catat barang datang
              </Button>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState
          title="Tidak ada kiriman yang menunggu"
          action={<LinkButton to="/shopping">Tinjau rencana belanja</LinkButton>}
        >
          Rencana harus disetujui sebelum barang dapat diterima.
        </EmptyState>
      )}
    </>
  )
}
function ReceiptForm({
  data,
  plan,
  onSuccess,
  onBack,
}: {
  data: Workspace
  plan: ShoppingPlan
  onSuccess: (id: string) => void
  onBack: () => void
}) {
  const [transactionId] = useState(() => crypto.randomUUID())
  const lock = useRef(false)
  const command = useWorkspaceCommand()
  const lines = plan.lines.filter((l) => l.received < l.quantity)
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<ReceiptValues>({
    resolver: zodResolver(receiptInput),
    defaultValues: {
      time: '2026-12-25T09:00',
      shipping: 0,
      lines: lines.map((l) => ({
        ingredientId: l.ingredientId,
        quantity: Math.round((l.quantity - l.received) * 1000) / 1000,
        price: l.price,
      })),
    },
  })
  const values = useWatch({ control })
  const total = (values.lines ?? []).reduce(
    (sum, l) => sum + Math.ceil((Number(l.quantity) || 0) * (Number(l.price) || 0)),
    Number(values.shipping) || 0,
  )
  return (
    <form
      noValidate
      onSubmit={handleSubmit(async (values) => {
        if (lock.current) return
        lock.current = true
        try {
          await command.mutateAsync({
            type: 'receipt',
            id: transactionId,
            planId: plan.id,
            ...values,
          })
          onSuccess(transactionId)
        } catch {
          /* Mutation menampilkan kegagalan tanpa mengulang transaksi. */
        } finally {
          lock.current = false
        }
      })}
      aria-busy={isSubmitting}
      className="figma-two-column"
    >
      <fieldset disabled={isSubmitting} className="takita-panel min-w-0 space-y-5">
        <legend className="sr-only">Penerimaan dari {plan.supplier}</legend>
        <h2 className="text-xl">Kiriman {plan.supplier}</h2>
        <p className="text-sm text-muted-ink">
          Kosongkan jumlah menjadi 0 untuk bahan yang belum datang.
        </p>
        <label className="block text-sm font-bold">
          Waktu tiba · {data.profile.timezone}
          <Input
            type="datetime-local"
            className="mt-2"
            {...register('time')}
            aria-invalid={Boolean(errors.time)}
          />
        </label>
        <DataTable
          mobileCards
          caption="Bahan yang diterima"
          headers={['Bahan', 'Dibeli', 'Harga / satuan', 'Subtotal']}
        >
          {lines.map((line, index) => (
            <tr key={line.ingredientId}>
              <td className="takita-cell">
                <span className="flex items-center gap-2">
                  <IngredientIcon name={line.name} />
                  <strong>{line.name}</strong>
                </span>
                <p className="mt-2 text-xs text-muted-ink">
                  Sisa{' '}
                  {(Math.round((line.quantity - line.received) * 1000) / 1000).toLocaleString(
                    'id-ID',
                  )}{' '}
                  {line.unit} · diterima {line.received}
                </p>
                <p className="mt-2 text-xs text-action">
                  Stok {data.ingredients.find((i) => i.id === line.ingredientId)?.stock} +{' '}
                  {Number(values.lines?.[index]?.quantity) || 0} {line.unit}
                </p>
              </td>
              <td className="takita-cell">
                <label className="text-xs">
                  Jumlah kali ini ({line.unit})
                  <Input
                    className="mt-2 min-w-20"
                    type="number"
                    min="0"
                    step="0.001"
                    {...register(`lines.${index}.quantity`, { valueAsNumber: true })}
                    aria-invalid={Boolean(errors.lines?.[index]?.quantity)}
                  />
                </label>
              </td>
              <td className="takita-cell">
                <label className="text-xs">
                  Harga aktual / {line.unit} (Rp)
                  <Input
                    className="mt-2 min-w-24"
                    type="number"
                    min="1"
                    step="1"
                    {...register(`lines.${index}.price`, { valueAsNumber: true })}
                    aria-invalid={Boolean(errors.lines?.[index]?.price)}
                  />
                </label>
              </td>
              <td className="takita-cell font-bold">
                {formatCurrency(
                  Math.ceil(
                    (Number(values.lines?.[index]?.quantity) || 0) *
                      (Number(values.lines?.[index]?.price) || 0),
                  ),
                )}
              </td>
            </tr>
          ))}
        </DataTable>
        <label className="block text-sm font-bold">
          Ongkir aktual kiriman ini (Rp)
          <Input
            type="number"
            min="0"
            step="1"
            className="mt-2"
            {...register('shipping', { valueAsNumber: true })}
            aria-invalid={Boolean(errors.shipping)}
          />
        </label>
      </fieldset>
      <aside className="takita-panel space-y-4">
        <h2 className="text-xl">Ringkasan penerimaan</h2>
        <p className="text-sm text-muted-ink">Biaya aktual termasuk satu ongkir</p>
        <p className="break-words text-3xl font-bold">{formatCurrency(total)}</p>
        <p className="border-t border-stroke pt-4 text-sm text-muted-ink">
          Dana tersedia:{' '}
          {availableBudget(data) === null ? 'Belum diatur' : formatCurrency(availableBudget(data)!)}
        </p>
        <Notice>Periksa jumlah dan biaya aktual. Pratinjau belum mengubah saldo.</Notice>
        {Object.keys(errors).length > 0 && (
          <Notice danger>
            Periksa tanggal, jumlah positif, harga, dan ongkir. Jumlah menggunakan maksimal tiga
            desimal; biaya rupiah bulat.
          </Notice>
        )}
        {command.isError && <Notice danger>{command.error.message}</Notice>}
        <Button type="submit" isLoading={isSubmitting} className="w-full">
          Simpan penerimaan
        </Button>
        <Button variant="secondary" disabled={isSubmitting} onClick={onBack} className="w-full">
          Kembali ke kiriman
        </Button>
      </aside>
      <div className="xl:col-span-2">
        <TakiTip title="Periksa kembali strukmu">
          Sesuaikan jumlah dan harga yang kamu bayar agar catatan pengeluaran dan stok tetap akurat.
        </TakiTip>
      </div>
    </form>
  )
}
