import { useQuery } from '@tanstack/react-query'
import { Badge, EmptyState, Notice } from '@/components/shared/WorkspaceUi'
import { Button } from '@/components/ui/button'
import { getActiveMarketSignals } from '../api/marketApi'

export function MarketRisks({ ingredient }: { ingredient: string }) {
  const query = useQuery({
    queryKey: ['market-signals', 'active', 'Karawang', ingredient],
    queryFn: ({ signal }) => getActiveMarketSignals(ingredient, 'Karawang', signal),
    retry: false,
  })
  if (query.isPending) return <Notice>Memuat faktor risiko…</Notice>
  if (query.isError)
    return (
      <>
        <Notice danger>Data risiko belum tersedia.</Notice>
        <Button onClick={() => void query.refetch()}>Coba lagi</Button>
      </>
    )
  if (!query.data.length)
    return (
      <EmptyState title="Belum ada risiko aktif yang terverifikasi">
        Informasi yang menunggu pemeriksaan, ditolak, atau kedaluwarsa tidak muncul di sini.
      </EmptyState>
    )
  return (
    <div className="grid gap-5 md:grid-cols-2">
      {query.data.map((item) => (
        <article key={item.id} className="takita-panel">
          <Badge tone="warning">{item.category} · terverifikasi dalam latihan</Badge>
          <h2 className="my-4 text-xl">{item.title}</h2>
          <p>{item.summary}</p>
          <p className="mt-3 text-sm text-muted-ink">
            {item.city} · berlaku {item.eventAt} – {item.expiresAt}
            <br />
            Terbit {item.publishedAt}
          </p>
          <details className="mt-4 rounded-control bg-blue-soft p-4">
            <summary className="cursor-pointer font-bold">Sumber: {item.source}</summary>
            <p className="mt-3 text-sm">{item.evidence}</p>
          </details>
        </article>
      ))}
    </div>
  )
}
