import { Link } from 'react-router-dom'
import { CalendarDays, ShoppingBasket, ChevronRight } from 'lucide-react'
import {
  WorkspaceView,
  ScreenHeading,
  Metric,
  DataTable,
  Badge,
  EmptyState,
} from '@/components/shared/WorkspaceUi'
import { LinkButton } from '@/components/shared/LinkButton'
import { formatCurrency } from '@/lib/format'
import { planStatusNames } from '@/features/shopping/pages/PlansPage'

export function HistoryPage() {
  return (
    <WorkspaceView>
      {(data) => {
        const pending = data.plans.filter((p) => !['completed', 'rejected'].includes(p.status))
        const spent = data.receipts.reduce((sum, r) => sum + r.total, 0)
        const latest = [...data.receipts].sort((a, b) => b.time.localeCompare(a.time))[0]
        return (
          <>
            <ScreenHeading
              title="Catatan belanja"
              description="Lihat rencana yang tersimpan dan belanja yang sudah selesai."
              action={<LinkButton to="/reports">Laporan belanja</LinkButton>}
            />
            <div className="mb-6 grid gap-4 md:grid-cols-3">
              <Metric
                label="Sudah dibelanjakan"
                value={formatCurrency(spent)}
                detail={`${data.receipts.length} kiriman dicatat`}
              />
              <Metric
                icon={ShoppingBasket}
                label="Rencana aktif"
                value={`${pending.length} rencana`}
                detail="Draf dan kiriman belum lengkap"
              />
              <Metric
                icon={CalendarDays}
                label="Belanja terakhir"
                value={latest ? latest.time.slice(0, 10) : 'Belum ada'}
                detail={latest?.supplier}
              />
            </div>
            {pending.length || data.receipts.length ? (
              <section className="takita-panel">
                <DataTable
                  mobileCards
                  caption="Catatan rencana dan penerimaan"
                  headers={['Tanggal', 'Keterangan', 'Nilai belanja', 'Status', 'Rincian']}
                >
                  {pending.map((p) => (
                    <tr key={p.id}>
                      <td className="takita-cell">{p.start}</td>
                      <td className="takita-cell font-bold">
                        {p.lines.map((l) => l.name).join(', ')}
                      </td>
                      <td className="takita-cell">{formatCurrency(p.total)}</td>
                      <td className="takita-cell">
                        <Badge tone="attention">{planStatusNames[p.status]}</Badge>
                      </td>
                      <td className="takita-cell">
                        <Link
                          className="inline-flex min-h-11 items-center text-link"
                          aria-label={`Buka rencana ${p.start}`}
                          to={`/shopping/${p.id}`}
                        >
                          <ChevronRight size={20} />
                        </Link>
                      </td>
                    </tr>
                  ))}
                  {[...data.receipts].reverse().map((r) => (
                    <tr key={r.id}>
                      <td className="takita-cell">{r.time.slice(0, 10)}</td>
                      <td className="takita-cell font-bold">
                        {r.lines.map((l) => l.name).join(', ')}
                      </td>
                      <td className="takita-cell">{formatCurrency(r.total)}</td>
                      <td className="takita-cell">
                        <Badge>Dicatat</Badge>
                      </td>
                      <td className="takita-cell">
                        <Link
                          className="inline-flex min-h-11 items-center text-link"
                          aria-label={`Buka penerimaan ${r.time}`}
                          to={`/reports?receipt=${r.id}`}
                        >
                          <ChevronRight size={20} />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </DataTable>
              </section>
            ) : (
              <EmptyState title="Belum ada catatan belanja">
                Rencana tersimpan dan penerimaan barang akan muncul di sini.
              </EmptyState>
            )}
            <div className="mt-6 flex justify-end">
              <LinkButton to="/ai-agent/recommendations">Buat rencana baru</LinkButton>
            </div>
          </>
        )
      }}
    </WorkspaceView>
  )
}
