import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Bell, ChefHat, ChevronRight, Package, Store, Wallet } from 'lucide-react'
import { WorkspaceView, ScreenHeading, Notice } from '@/components/shared/WorkspaceUi'
import { LinkButton } from '@/components/shared/LinkButton'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { EditorForm } from '@/components/shared/EditorForm'
import { TakiTip } from '@/components/shared/TakiTip'
import { BusinessForm } from '@/features/businesses/components/BusinessForm'
import { useWorkspaceCommand } from '@/features/businesses/hooks/useWorkspace'
import { useBusiness } from '@/features/businesses/BusinessContext'
import { availableBudget } from '@/features/businesses/lib/workspace'
import { formatCurrency } from '@/lib/format'

export function SettingsPage() {
  const command = useWorkspaceCommand()
  const [params, setParams] = useSearchParams()
  const [logout, setLogout] = useState(false)
  const { leave } = useBusiness()
  const panel = params.get('panel')
  return (
    <WorkspaceView>
      {(data) => (
        <>
          <ScreenHeading
            title={
              panel === 'profile'
                ? 'Edit profil usaha'
                : panel === 'budget'
                  ? 'Anggaran mingguan'
                  : 'Kelola warung'
            }
            description={
              panel
                ? 'Perbarui informasi yang dipakai untuk merencanakan belanja.'
                : 'Perbarui profil, menu, dan batas belanja mingguan.'
            }
          />
          {panel ? (
            <div className="figma-form-layout">
              <section className="takita-panel">
                {panel === 'budget' ? (
                  <EditorForm
                    fields={[
                      {
                        name: 'budget',
                        label: 'Batas belanja (Rp)',
                        type: 'number',
                        step: 1,
                        optional: true,
                        value: data.profile.budget ?? '',
                        hint: 'Periode latihan 21–27 Desember 2026. Awal minggu Senin.',
                      },
                    ]}
                    submitLabel="Simpan anggaran"
                    onCancel={() => setParams({})}
                    onSave={async (v) => {
                      await command.mutateAsync({
                        type: 'profile',
                        profile: {
                          ...data.profile,
                          budget: v.budget === '' ? null : Number(v.budget),
                        },
                      })
                      setParams({})
                    }}
                  />
                ) : (
                  <BusinessForm
                    profile={data.profile}
                    onCancel={() => setParams({})}
                    onSave={async (profile) => {
                      await command.mutateAsync({ type: 'profile', profile })
                      setParams({})
                    }}
                  />
                )}
              </section>
              <TakiTip vertical title="Tips dari Taki">
                {panel === 'budget'
                  ? `Dana tersedia: ${availableBudget(data) === null ? 'belum diatur' : formatCurrency(availableBudget(data)!)}. Perubahan anggaran meminta pemeriksaan ulang draf belanja.`
                  : 'Pilih lokasi warung agar harga yang kamu lihat sesuai dengan pasar di daerahmu.'}
              </TakiTip>
            </div>
          ) : (
            <div className="grid items-stretch gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
              <aside className="takita-panel flex flex-col items-center text-center">
                <div className="mb-5 mt-4 flex size-24 items-center justify-center rounded-full bg-accent-soft text-3xl font-bold text-accent-ink">
                  PC
                </div>
                <h2 className="text-xl">Pemilik Contoh</h2>
                <p className="mb-8 mt-2 break-all text-sm text-muted-ink">pemilik@example.test</p>
                <Link
                  to="/businesses"
                  className="mb-6 flex w-full items-center gap-3 rounded-control bg-canvas p-4 text-left"
                >
                  <Store className="shrink-0 text-action" />
                  <span>
                    <strong className="block text-sm">{data.profile.name}</strong>
                    <span className="text-xs text-muted-ink">
                      {data.profile.city} · Ganti usaha
                    </span>
                  </span>
                </Link>
                <Button className="mt-auto w-full" onClick={() => setParams({ panel: 'profile' })}>
                  Edit profil
                </Button>
                <Button
                  className="mt-3 w-full bg-accent-soft text-accent-ink"
                  variant="ghost"
                  onClick={() => setLogout(true)}
                >
                  Keluar
                </Button>
              </aside>
              <section className="takita-panel divide-y divide-stroke">
                {[
                  {
                    to: '/kitchen/recipes',
                    title: 'Menu dan resep',
                    detail: `${data.recipes.length} menu di warungmu`,
                    icon: ChefHat,
                  },
                  {
                    to: '/settings?panel=budget',
                    title: 'Anggaran mingguan',
                    detail:
                      data.profile.budget === null
                        ? 'Belum ditetapkan'
                        : `${formatCurrency(data.profile.budget)} per minggu`,
                    icon: Wallet,
                  },
                  {
                    to: '/kitchen',
                    title: 'Bahan dan stok',
                    detail: 'Perbarui jumlah dan pemakaian harian',
                    icon: Package,
                  },
                  {
                    to: '/notifications',
                    title: 'Notifikasi',
                    detail: 'Lihat pemberitahuan dari Taki',
                    icon: Bell,
                  },
                  {
                    to: '/settings?panel=profile',
                    title: 'Profil usaha',
                    detail: `${data.profile.kind} di ${data.profile.city}`,
                    icon: Store,
                  },
                ].map(({ to, title, detail, icon: Icon }) => (
                  <Link key={to} to={to} className="flex min-h-[104px] items-center gap-4 py-5">
                    <span className="rounded-control bg-blue-soft p-3 text-action">
                      <Icon size={22} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <strong className="block text-base">{title}</strong>
                      <span className="mt-1 block text-sm text-muted-ink">{detail}</span>
                    </span>
                    <ChevronRight size={18} />
                  </Link>
                ))}
              </section>
            </div>
          )}
          <div className="mt-5 flex flex-wrap gap-3">
            <LinkButton to="/notifications/rules" variant="ghost">
              Atur batas minimum & pengingat
            </LinkButton>
            {panel && (
              <LinkButton to="/settings" variant="ghost">
                Kembali ke pengaturan
              </LinkButton>
            )}
          </div>
          {command.isError && <Notice danger>{command.error.message}</Notice>}
          {logout && (
            <ConfirmDialog
              title="Keluar dari simulasi?"
              confirmLabel="Ya, keluar"
              onClose={() => setLogout(false)}
              onConfirm={leave}
            >
              Isian yang belum disimpan akan ditutup.
            </ConfirmDialog>
          )}
        </>
      )}
    </WorkspaceView>
  )
}
