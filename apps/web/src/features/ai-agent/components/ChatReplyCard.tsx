import type { ChatMessage } from '../api/chatApi'
import { Badge, DataTable } from '@/components/shared/WorkspaceUi'
import { IngredientIcon } from '@/components/shared/IngredientIcon'
import { PriceChart } from '@/features/prices/components/PriceChart'
import { formatCurrency } from '@/lib/format'

export function ChatReplyCard({ card }: { card: NonNullable<ChatMessage['card']> }) {
  if (card.kind === 'stock')
    return card.items.length ? (
      <div className="mt-4 rounded-control bg-canvas p-2">
        <DataTable
          mobileCards
          caption="Stok saat pertanyaan dikirim"
          headers={['Bahan', 'Stok saat ini', 'Per hari', 'Status']}
        >
          {card.items.map((i) => (
            <tr key={i.name}>
              <td className="takita-cell">
                <span className="flex items-center gap-2">
                  <IngredientIcon name={i.name} className="size-8" />
                  {i.name}
                </span>
              </td>
              <td className="takita-cell">
                {i.stock.toLocaleString('id-ID')} {i.unit}
              </td>
              <td className="takita-cell">
                {i.daily.toLocaleString('id-ID')} {i.unit}
              </td>
              <td className="takita-cell">
                <Badge tone={i.status === 'Cukup' ? 'neutral' : 'attention'}>{i.status}</Badge>
              </td>
            </tr>
          ))}
        </DataTable>
      </div>
    ) : null
  if (card.kind === 'budget')
    return (
      <div className="mt-4 rounded-control bg-canvas p-4 text-sm">
        <div className="flex flex-wrap justify-between gap-2">
          <span>Anggaran minggu ini</span>
          <strong>{card.budget === null ? 'Belum ditetapkan' : formatCurrency(card.budget)}</strong>
        </div>
        {card.budget !== null && card.budget > 0 && (
          <div className="my-4 h-3 rounded-full bg-blue-soft">
            <div
              className="h-full rounded-full bg-action"
              style={{ width: `${Math.min(100, (card.spent / card.budget) * 100)}%` }}
            />
          </div>
        )}
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <span className="text-muted-ink">Pengeluaran aktual</span>
            <strong className="mt-1 block">{formatCurrency(card.spent)}</strong>
          </div>
          <div>
            <span className="text-muted-ink">Dana tersedia</span>
            <strong className="mt-1 block">
              {card.available === null ? 'Belum ditetapkan' : formatCurrency(card.available)}
            </strong>
          </div>
        </div>
      </div>
    )
  return (
    <div className="mt-4 rounded-control bg-canvas p-4">
      <p className="text-sm">
        {card.series.name} · {card.series.market}
      </p>
      <p className="my-2 font-heading text-2xl font-bold">
        {card.series.history.at(-1)
          ? formatCurrency(card.series.history.at(-1)!.price)
          : 'Belum tersedia'}{' '}
        <span className="font-sans text-sm font-normal">/ {card.series.unit}</span>
      </p>
      <PriceChart series={card.series} compact />
      <p className="mt-2 text-xs text-muted-ink">{card.series.reason}</p>
    </div>
  )
}
