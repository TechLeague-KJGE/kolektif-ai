import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { useBusiness } from '../BusinessContext'
import { listBusinesses } from '../api/workspaceApi'
import { Badge, Notice, ScreenHeading } from '@/components/shared/WorkspaceUi'
import { Button } from '@/components/ui/button'
import { LinkButton } from '@/components/shared/LinkButton'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'

export function BusinessesPage() {
  const { session, switchBusiness } = useBusiness()
  const query = useQuery({
    queryKey: ['businesses', session?.userId],
    queryFn: ({ signal }) => listBusinesses(signal),
    enabled: session?.role === 'owner',
  })
  const [selected, setSelected] = useState<{ id: string; name: string } | null>(null)
  const navigate = useNavigate()
  return (
    <>
      <ScreenHeading
        title="Pilih usaha"
        description="Stok, percakapan, rencana, dan laporan terpisah untuk setiap usaha."
        action={<LinkButton to="/onboarding">Tambah usaha contoh</LinkButton>}
      />
      {query.isPending && <Notice>Memuat daftar usaha…</Notice>}
      {query.isError && (
        <Notice danger>
          {query.error.message}
          <Button onClick={() => void query.refetch()}>Coba lagi</Button>
        </Notice>
      )}
      <div className="grid gap-5 md:grid-cols-2">
        {query.data?.map((profile) => (
          <article key={profile.id} className="takita-panel">
            <Badge>{session?.businessId === profile.id ? 'Usaha aktif' : profile.kind}</Badge>
            <h2 className="mt-4 text-xl">{profile.name}</h2>
            <p className="mb-5 mt-2 text-muted-ink">
              {profile.city} · {profile.market}
            </p>
            <Button
              variant="secondary"
              disabled={session?.businessId === profile.id}
              onClick={() => setSelected(profile)}
            >
              Buka usaha
            </Button>
          </article>
        ))}
      </div>
      {selected && (
        <ConfirmDialog
          title={`Beralih ke ${selected.name}?`}
          confirmLabel="Lanjut ganti usaha"
          onClose={() => setSelected(null)}
          onConfirm={() => {
            switchBusiness(selected.id)
            navigate('/dashboard')
          }}
        >
          Isian yang belum disimpan akan ditutup. Data usaha tujuan akan dimuat ulang.
        </ConfirmDialog>
      )}
    </>
  )
}
