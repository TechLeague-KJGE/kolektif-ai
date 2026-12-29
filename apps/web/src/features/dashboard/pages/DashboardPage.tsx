import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { WorkspaceView, Metric, Badge, EmptyState, Notice } from '@/components/shared/WorkspaceUi'
import { LinkButton } from '@/components/shared/LinkButton'
import type { Workspace } from '@/features/businesses/schemas'
import { availableBudget, stockStatus } from '@/features/businesses/lib/workspace'
import { getPriceForecast } from '@/features/prices/api/getPriceForecast'
import { PriceChart } from '@/features/prices/components/PriceChart'
import { useBusiness } from '@/features/businesses/BusinessContext'
import { formatCurrency } from '@/lib/format'
import { Button } from '@/components/ui/button'
import taki from '@/assets/takita/mascot/taki-belanja.png'
import { PageHeading } from '@/components/shared/PageHeading'
import { IngredientIcon } from '@/components/shared/IngredientIcon'
import { ShoppingBasket, Package } from 'lucide-react'

export function DashboardPage() {
  return <WorkspaceView>{(data) => <DashboardContent data={data} />}</WorkspaceView>
}
function DashboardContent({ data }: { data: Workspace }) {
  const { session } = useBusiness()
  const query = useQuery({
    queryKey: [
      'prices',
      session?.userId,
      data.profile.id,
      'chicken',
      data.profile.market,
      'normal',
    ],
    queryFn: ({ signal }) =>
      getPriceForecast(
        { ingredient: 'chicken', market: data.profile.market, scenario: 'normal' },
        signal,
      ),
    retry: false,
  })
  const funds = availableBudget(data)
  const low = data.ingredients.filter((i) => stockStatus(i) !== 'Cukup')
  const draft = data.plans.find((p) => p.status === 'draft')
  return (
    <>
      <section className="dashboard-banner" data-tour="dashboard-welcome">
        <div className="relative z-10 sm:max-w-[65%]">
          <PageHeading title="Beranda" className="text-2xl sm:text-[31px]">
            Selamat pagi, pemilik warung!
          </PageHeading>
          <p className="mb-4 mt-2 max-w-lg text-sm">
            {data.ingredients.length
              ? `${low.length} bahan perlu diperiksa. Yuk, siapkan kebutuhan jualan dengan lebih tenang.`
              : 'Belum ada bahan yang dicatat. Kamu tetap bisa melihat harga lokal.'}
          </p>
          <LinkButton
            className="min-h-10 py-2 text-sm"
            to={draft ? `/shopping/${draft.id}` : '/ai-agent/recommendations'}
          >
            <ShoppingBasket size={18} />
            Lihat rencana belanja
          </LinkButton>
        </div>
        <img
          src={taki}
          alt=""
          width={300}
          height={200}
          className="absolute right-2 top-0 hidden h-full w-[34%] object-contain sm:block"
        />
      </section>
      <div className="mb-5 grid gap-4 md:grid-cols-3" data-tour="dashboard-metrics">
        <Link to="/settings">
          <Metric
            icon={ShoppingBasket}
            label="Dana tersedia minggu ini"
            value={funds === null ? 'Belum diatur' : formatCurrency(funds)}
            detail="21–27 Desember 2026"
          />
        </Link>
        <Link to="/shopping">
          <Metric
            label="Estimasi rencana terbaru"
            value={draft ? formatCurrency(draft.total) : 'Belum ada draf'}
            detail="Bukan pengeluaran aktual"
          />
        </Link>
        <Link to="/kitchen?status=low">
          <Metric
            icon={Package}
            label="Stok perlu perhatian"
            value={`${low.length} bahan`}
            detail="Berdasarkan batas minimum"
          />
        </Link>
      </div>
      <div className="figma-two-column">
        <section className="takita-panel min-w-0" data-tour="dashboard-prices">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg">Tren harga ayam</h2>
            <Link to="/prices?ingredient=chicken" className="py-2 text-sm font-bold text-link">
              Semua harga →
            </Link>
          </div>
          {query.isPending && <Notice>Memuat harga…</Notice>}
          {query.isError && (
            <>
              <Notice danger>{query.error.message}</Notice>
              <Button variant="ghost" onClick={() => void query.refetch()}>
                Coba lagi
              </Button>
            </>
          )}
          {query.data && (
            <>
              <p className="font-heading text-2xl font-bold">
                {formatCurrency(query.data.history.at(-1)?.price ?? 0)}{' '}
                <span className="font-sans text-sm font-normal">/ kg</span>
              </p>
              <p className="mb-3 mt-1 text-xs text-muted-ink">
                {query.data.source} · {query.data.market} · 25 Des 2026
              </p>
              <PriceChart series={query.data} compact />
              <Link
                to="/ai-agent?ingredient=chicken"
                className="mt-3 block rounded-control bg-accent-soft px-3 py-2 text-xs"
              >
                <strong className="text-accent-ink">✦ Saran Taki</strong> · Periksa stok dan waktu
                beli sebelum belanja.
              </Link>
            </>
          )}
        </section>
        <section className="takita-panel" data-tour="dashboard-stock">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg">Stok dapur</h2>
            <Link to="/kitchen" className="text-xs font-bold text-link">
              Lihat semua
            </Link>
          </div>
          {data.ingredients.length ? (
            <ul className="divide-y divide-stroke">
              {[...data.ingredients]
                .sort((a, b) => a.stock - b.stock)
                .slice(0, 4)
                .map((item) => (
                  <li key={item.id}>
                    <Link
                      to={`/kitchen?ingredient=${item.id}`}
                      className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
                    >
                      <IngredientIcon name={item.name} />
                      <span className="flex-1">
                        <strong className="block">{item.name}</strong>
                        <span className="text-xs text-muted-ink">
                          {item.stock.toLocaleString('id-ID')} {item.unit}
                        </span>
                      </span>
                      <Badge tone={stockStatus(item) === 'Cukup' ? 'neutral' : 'attention'}>
                        {stockStatus(item)}
                      </Badge>
                    </Link>
                  </li>
                ))}
            </ul>
          ) : (
            <EmptyState
              title="Dapur masih kosong"
              action={<LinkButton to="/kitchen">Tambah bahan pertama</LinkButton>}
            >
              Catat bahan yang ada di dapurmu.
            </EmptyState>
          )}
          <LinkButton to="/kitchen" variant="ghost" className="mt-4 w-full bg-blue-soft text-sm">
            Perbarui stok
          </LinkButton>
        </section>
      </div>
      <div className="mt-5 flex flex-wrap gap-3">
        <LinkButton to="/kitchen/orders" variant="secondary">
          Pesanan aktif ({data.orders.filter((o) => o.status === 'active').length})
        </LinkButton>
        <LinkButton to="/receiving" variant="secondary">
          Periksa barang datang
        </LinkButton>
      </div>
    </>
  )
}
