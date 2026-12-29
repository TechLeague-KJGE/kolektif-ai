import { useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import {
  WorkspaceView,
  ScreenHeading,
  DataTable,
  EmptyState,
} from '@/components/shared/WorkspaceUi'
import { LinkButton } from '@/components/shared/LinkButton'
import { KitchenNavigation } from '../../components/KitchenNavigation'
import type { Workspace } from '@/features/businesses/schemas'

const names = {
  initial: 'Stok awal',
  correction: 'Koreksi',
  usage: 'Pemakaian',
  damage: 'Kerusakan',
  receipt: 'Penerimaan',
}
export function StockHistoryPage() {
  return <WorkspaceView>{(data) => <HistoryContent data={data} />}</WorkspaceView>
}
function HistoryContent({ data }: { data: Workspace }) {
  const [params] = useSearchParams()
  const [ingredient, setIngredient] = useState(params.get('ingredient') ?? '')
  const [kind, setKind] = useState('')
  const rows = data.movements.filter(
    (m) => (!ingredient || m.ingredientId === ingredient) && (!kind || m.kind === kind),
  )
  return (
    <>
      <ScreenHeading
        title="Riwayat stok"
        description="Jejak jumlah masuk dan keluar, terpisah dari biaya belanja."
        action={<LinkButton to="/kitchen/usage">Catat pemakaian</LinkButton>}
      />
      <KitchenNavigation />
      <section className="takita-panel">
        <div className="mb-5 flex flex-wrap gap-3">
          <label className="min-w-48 flex-1 text-sm font-bold">
            Bahan
            <select
              className="takita-select mt-2"
              value={ingredient}
              onChange={(e) => setIngredient(e.target.value)}
            >
              <option value="">Semua bahan</option>
              {data.ingredients.map((i) => (
                <option value={i.id} key={i.id}>
                  {i.name}
                </option>
              ))}
            </select>
          </label>
          <label className="min-w-48 flex-1 text-sm font-bold">
            Jenis
            <select
              className="takita-select mt-2"
              value={kind}
              onChange={(e) => setKind(e.target.value)}
            >
              <option value="">Semua jenis</option>
              {Object.entries(names).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        </div>
        {rows.length ? (
          <DataTable
            caption="Pergerakan stok"
            headers={[
              'Waktu latihan',
              'Bahan / jenis',
              'Perubahan',
              'Sebelum → sesudah',
              'Alasan / referensi',
            ]}
          >
            {rows.map((row) => (
              <tr key={row.id}>
                <td className="takita-cell whitespace-nowrap">{row.time.replace('T', ' ')} WIB</td>
                <td className="takita-cell">
                  <strong>{row.name}</strong>
                  <p>{names[row.kind]}</p>
                </td>
                <td className="takita-cell">
                  {row.quantity >= 0 ? '+' : ''}
                  {row.quantity.toLocaleString('id-ID')} {row.unit}
                </td>
                <td className="takita-cell">
                  {row.before} → {row.after} {row.unit}
                </td>
                <td className="takita-cell">
                  {row.reason}
                  {row.receiptId && (
                    <Link
                      className="block py-2 font-bold text-link"
                      to={`/reports?receipt=${row.receiptId}`}
                    >
                      Lihat kiriman
                    </Link>
                  )}
                </td>
              </tr>
            ))}
          </DataTable>
        ) : (
          <EmptyState title="Belum ada catatan yang cocok">
            Ubah filter atau mulai dari pencatatan bahan pertama.
          </EmptyState>
        )}
      </section>
    </>
  )
}
