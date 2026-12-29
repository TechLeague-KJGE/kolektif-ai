import {
  WorkspaceView,
  ScreenHeading,
  Badge,
  EmptyState,
  Notice,
} from '@/components/shared/WorkspaceUi'
import { LinkButton } from '@/components/shared/LinkButton'
import { Button } from '@/components/ui/button'
import { useWorkspaceCommand } from '@/features/businesses/hooks/useWorkspace'
import { getNotifications } from '@/features/businesses/lib/workspace'
import taki from '@/assets/takita/mascot/taki-sapa.png'

export function NotificationsPage() {
  const command = useWorkspaceCommand()
  return (
    <WorkspaceView>
      {(data) => {
        const notifications = getNotifications(data)
        return (
          <>
            <ScreenHeading
              title="Kabar dari Taki"
              description={`${notifications.filter((n) => !n.read).length} pemberitahuan belum dibaca untuk ${data.profile.name}.`}
              action={
                <LinkButton to="/notifications/rules" variant="secondary">
                  Atur pengingat
                </LinkButton>
              }
            />
            <p className="mb-4 text-sm text-muted-ink">
              Lonceng menghitung belum dibaca. Dibaca tidak berarti kejadian sudah selesai.
            </p>
            {notifications.some((n) => !n.read) && (
              <Button
                className="mb-5"
                variant="secondary"
                isLoading={command.isPending}
                onClick={() =>
                  command.mutate({
                    type: 'read-notifications',
                    ids: notifications.map((n) => n.id),
                  })
                }
              >
                Tandai semua dibaca
              </Button>
            )}
            {command.isError && <Notice danger>{command.error.message}</Notice>}
            {notifications.length ? (
              <div className="takita-panel space-y-3">
                {notifications.map((n) => (
                  <article
                    key={n.id}
                    className={`flex items-start gap-4 rounded-control p-4 ${n.read ? '' : 'bg-blue-soft/70'}`}
                  >
                    <img src={taki} alt="" className="mt-1 size-16 shrink-0 object-contain" />
                    <div className="min-w-0 flex-1">
                      <Badge tone={n.read ? 'neutral' : 'warning'}>
                        {n.read ? 'Sudah dibaca' : 'Belum dibaca'}
                      </Badge>
                      <h2 className="mt-3 text-lg">{n.title}</h2>
                      <p className="my-2 text-muted-ink">{n.description}</p>
                      <p className="text-xs text-muted-ink">
                        Kondisi latihan 25 Des 2026 · {data.profile.name}
                      </p>
                      <div className="mt-4 flex flex-wrap gap-3">
                        <LinkButton to={n.to} variant="secondary">
                          Lihat rincian
                        </LinkButton>
                        {!n.read && (
                          <Button
                            variant="ghost"
                            isLoading={command.isPending}
                            onClick={() =>
                              command.mutate({ type: 'read-notifications', ids: [n.id] })
                            }
                          >
                            Tandai dibaca
                          </Button>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <EmptyState title="Tidak ada peringatan aktif">
                Kebutuhan yang melewati batas atau draf baru akan muncul di sini selama simulasi.
              </EmptyState>
            )}
          </>
        )
      }}
    </WorkspaceView>
  )
}
