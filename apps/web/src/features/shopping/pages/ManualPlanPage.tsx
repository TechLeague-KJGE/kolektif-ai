import { useSearchParams } from 'react-router-dom'
import { WorkspaceView, ScreenHeading, EmptyState } from '@/components/shared/WorkspaceUi'
import { LinkButton } from '@/components/shared/LinkButton'
import { PlanForm } from '../components/PlanForm'

export function ManualPlanPage() {
  const [params] = useSearchParams()
  return (
    <WorkspaceView>
      {(data) => (
        <>
          <ScreenHeading
            title="Rencana manual"
            description="Tetap bisa menyusun rencana ketika layanan AI terganggu."
            action={
              <LinkButton to="/shopping" variant="secondary">
                Daftar rencana
              </LinkButton>
            }
          />
          {data.ingredients.length ? (
            <section className="takita-panel">
              <PlanForm data={data} quote={data.quotes.find((q) => q.id === params.get('quote'))} />
            </section>
          ) : (
            <EmptyState
              title="Tambahkan bahan terlebih dahulu"
              action={<LinkButton to="/kitchen">Buka dapur</LinkButton>}
            >
              Rencana memakai bahan yang tercatat pada usaha ini.
            </EmptyState>
          )}
        </>
      )}
    </WorkspaceView>
  )
}
