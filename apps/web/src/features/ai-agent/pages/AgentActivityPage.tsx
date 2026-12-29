import { WorkspaceView, ScreenHeading, Badge, EmptyState } from '@/components/shared/WorkspaceUi'
import { LinkButton } from '@/components/shared/LinkButton'
import { AgentNavigation } from '../components/AgentNavigation'
import { runStatusNames } from './AgentRunPage'

export function AgentActivityPage() {
  return (
    <WorkspaceView>
      {(data) => (
        <>
          <ScreenHeading
            title="Aktivitas Taki"
            description="Buka proses yang sama tanpa menjalankan ulang permintaan."
          />
          <AgentNavigation />
          {data.runs.length ? (
            <div className="space-y-4">
              {data.runs.map((run) => (
                <article key={run.id} className="takita-panel">
                  <Badge>{runStatusNames[run.status]}</Badge>
                  <h2 className="my-3 text-lg">{run.goal}</h2>
                  <p className="text-sm text-muted-ink">
                    {run.time.replace('T', ' ')} · {run.days} hari · {run.orderIds.length} pesanan
                    terpilih
                  </p>
                  <p className="mt-3">{run.step}</p>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <LinkButton to={`/ai-agent/runs/${run.id}`} variant="secondary">
                      Buka proses
                    </LinkButton>
                    {run.planId && (
                      <LinkButton to={`/shopping/${run.planId}`} variant="ghost">
                        Buka draf & keputusan
                      </LinkButton>
                    )}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <EmptyState
              title="Belum ada aktivitas Taki"
              action={<LinkButton to="/ai-agent/recommendations">Siapkan rekomendasi</LinkButton>}
            >
              Setiap tugas contoh akan tercatat di usaha yang aktif.
            </EmptyState>
          )}
        </>
      )}
    </WorkspaceView>
  )
}
