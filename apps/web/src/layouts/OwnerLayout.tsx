import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  Bell,
  ChefHat,
  ChartNoAxesCombined,
  House,
  LogOut,
  Menu,
  MessageCircle,
  History,
  CalendarDays,
  ChevronDown,
  Settings,
  ShoppingBasket,
  Store,
  X,
} from 'lucide-react'
import { useBusiness } from '@/features/businesses/BusinessContext'
import { useWorkspace } from '@/features/businesses/hooks/useWorkspace'
import { getNotifications, stockStatus } from '@/features/businesses/lib/workspace'
import { TakitaLogo } from '@/components/shared/TakitaLogo'
import { SkipLink } from '@/components/shared/SkipLink'
import { Notice, ScreenHeading } from '@/components/shared/WorkspaceUi'
import { Button } from '@/components/ui/button'
import { LinkButton } from '@/components/shared/LinkButton'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { cn } from '@/lib/utils'
import { isMockMode } from '@/lib/demo-api'
import taki from '@/assets/takita/mascot/taki-sapa.png'
import { Tutorial } from '@/features/tutorial/components/Tutorial'

const navigation = [
  { to: '/dashboard', label: 'Beranda', icon: House },
  { to: '/prices', label: 'Harga bahan', icon: ChartNoAxesCombined },
  { to: '/kitchen', label: 'Stok dapu', icon: ChefHat },
  { to: '/shopping', label: 'Rencana belanja', icon: ShoppingBasket },
  { to: '/history', label: 'Riwayat', icon: History },
  { to: '/ai-agent', label: 'Tanya Taki', icon: MessageCircle },
]
const mobileNavigation = [navigation[0], navigation[1], navigation[5], navigation[2], navigation[3]]
export function OwnerLayout() {
  const { session, leave } = useBusiness()
  const query = useWorkspace()
  const location = useLocation()
  const [menu, setMenu] = useState(false)
  const [logout, setLogout] = useState(false)
  const sidebarRef = useRef<HTMLElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  function closeMenu() {
    setMenu(false)
    menuButtonRef.current?.focus()
  }
  useEffect(() => {
    if (menu) sidebarRef.current?.querySelector('a')?.focus()
  }, [menu])
  if (!isMockMode)
    return (
      <main className="mx-auto max-w-xl space-y-5 p-8">
        <ScreenHeading title="Integrasi API belum tersedia" />
        <Notice>
          Halaman operasional menunggu integrasi API BE. Jalankan npm run dev:mock untuk mencoba
          seluruh tampilan.
        </Notice>
        <LinkButton to="/welcome">Halaman awal</LinkButton>
      </main>
    )
  if (!session) return <Navigate to="/demo" replace />
  if (session.role !== 'owner')
    return (
      <main className="p-8">
        <ScreenHeading title="Akses ditolak" />
        <Notice danger>Ruang ini khusus pemilik usaha.</Notice>
        <LinkButton to="/market-review">Kembali ke ruang peninjau</LinkButton>
      </main>
    )
  const unread = query.data ? getNotifications(query.data).filter((n) => !n.read).length : null
  const title =
    navigation.find((n) => location.pathname.startsWith(n.to))?.label ??
    {
      '/reports': 'Laporan belanja',
      '/settings': 'Pengaturan',
      '/notifications': 'Notifikasi',
      '/receiving': 'Rencana belanja',
    }[location.pathname] ??
    'Usaha saya'
  const low = query.data?.ingredients.filter((i) => stockStatus(i) !== 'Cukup').length ?? 0
  const active = (to: string) =>
    location.pathname.startsWith(to) ||
    (to === '/history' && location.pathname === '/reports') ||
    (to === '/shopping' && location.pathname === '/receiving')
  return (
    <div className="min-h-screen lg:pl-[232px]">
      <SkipLink />
      <aside
        ref={sidebarRef}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && menu) closeMenu()
        }}
        aria-label="Menu pemilik"
        className={cn(
          'z-30 border-r border-stroke bg-surface lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-[232px] lg:flex-col lg:overflow-y-auto',
          menu ? 'fixed inset-x-0 top-0 max-h-[90dvh] overflow-y-auto shadow-popover' : 'hidden',
        )}
      >
        <div className="flex items-center justify-between px-5 py-5">
          <Link to="/dashboard" onClick={() => setMenu(false)} aria-label="Takita · beranda">
            <TakitaLogo />
          </Link>
          <Button className="lg:hidden" variant="ghost" aria-label="Tutup menu" onClick={closeMenu}>
            <X size={20} />
          </Button>
        </div>
        <Link
          to="/businesses"
          onClick={() => setMenu(false)}
          className="mx-3 mb-5 flex items-center gap-3 rounded-control bg-blue-soft p-3"
        >
          <Store size={22} className="shrink-0 text-action" />
          <span className="min-w-0 flex-1">
            <strong className="block break-words text-sm">
              {query.data?.profile.name ?? 'Memuat usaha…'}
            </strong>
            <span className="text-xs text-muted-ink">
              {query.data?.profile.city ?? 'Usaha contoh'}
            </span>
          </span>
          <ChevronDown size={14} />
        </Link>
        <p className="mb-3 px-6 text-[11px] font-bold tracking-[0.12em] text-muted-ink">
          MENU UTAMA
        </p>
        <nav aria-label="Navigasi pemilik" className="space-y-1 px-3 pb-4">
          {navigation.map(({ to, label, icon: Icon }) => (
            <NavLink
              to={to}
              key={to}
              onClick={() => setMenu(false)}
              aria-current={active(to) ? 'page' : undefined}
              className={() =>
                cn(
                  'flex min-h-[46px] items-center gap-3 rounded-control px-4 py-2.5 text-sm font-bold',
                  active(to) ? 'bg-action text-white' : 'text-muted-ink hover:bg-blue-soft',
                )
              }
            >
              <Icon size={20} aria-hidden="true" />
              {label}
              {to === '/kitchen' && low > 0 && (
                <span className="ml-auto rounded-full bg-accent-soft px-1.5 text-xs text-accent-ink">
                  {low}
                </span>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="mx-3 mt-3 border-t border-stroke pt-6">
          {location.pathname.startsWith('/ai-agent') ? (
            <div className="space-y-2 px-3 pb-4 text-xs">
              <p className="font-bold tracking-wider text-muted-ink">OBROLAN & AKTIVITAS</p>
              <Link className="block py-2 text-link" to="/ai-agent">
                Percakapan usaha ini
              </Link>
              <Link className="block py-2 text-link" to="/ai-agent/activity">
                Riwayat tugas Taki
              </Link>
              <Link className="block py-2 text-link" to="/ai-agent/recommendations">
                Buat rekomendasi
              </Link>
            </div>
          ) : (
            <div className="rounded-panel bg-blue-soft px-4 pb-3 text-center">
              <img src={taki} alt="" className="mx-auto -mt-4 size-20 object-contain" />
              <p className="text-sm font-bold">Ada pertanyaan?</p>
              <LinkButton
                to="/ai-agent"
                variant="ghost"
                className="mt-2 min-h-9 w-full rounded-full bg-surface py-1 text-xs"
              >
                Tanya Taki
              </LinkButton>
            </div>
          )}
        </div>
        <div className="mt-auto p-3">
          <NavLink
            to="/settings"
            onClick={() => setMenu(false)}
            className={({ isActive }) =>
              cn(
                'flex min-h-12 items-center gap-3 rounded-control px-4 text-sm font-bold',
                isActive ? 'bg-action text-white' : 'text-muted-ink',
              )
            }
          >
            <Settings size={20} />
            Pengaturan
          </NavLink>
          <details className="px-4 text-xs text-muted-ink">
            <summary className="cursor-pointer py-2">Data contoh · mode FE</summary>
            <p className="py-2">Muat ulang mengembalikan data latihan.</p>
            <Link to="/demo" className="block py-2 text-link">
              Panduan & galeri simulasi
            </Link>
            <Button
              variant="ghost"
              onClick={() => setLogout(true)}
              className="w-full justify-start text-sm"
            >
              <LogOut size={18} />
              Keluar simulasi
            </Button>
          </details>
        </div>
      </aside>
      <header className="flex min-h-[74px] items-center justify-between gap-2 border-b border-stroke bg-surface px-3 py-3 sm:gap-3 sm:px-7">
        <div className="flex min-w-0 flex-1 items-center gap-1 sm:gap-3">
          <Button
            ref={menuButtonRef}
            variant="ghost"
            className="size-11 min-h-11 shrink-0 p-0 lg:hidden"
            aria-expanded={menu}
            aria-label="Buka menu"
            onClick={() => setMenu(true)}
          >
            <Menu size={23} />
          </Button>
          <div className="min-w-0">
            <p className="truncate font-heading text-base font-bold sm:text-2xl" title={title}>
              {title}
            </p>
            <p
              className="truncate text-[10px] text-muted-ink lg:hidden"
              title={`${query.data?.profile.name ?? 'Usaha contoh'} · Data contoh`}
            >
              {query.data?.profile.name} · Data contoh
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-0.5 sm:gap-3">
          <span className="hidden items-center gap-2 whitespace-nowrap text-xs text-muted-ink md:flex">
            <CalendarDays size={18} />
            Jumat, 25 Des 2026
          </span>
          <Tutorial
            key={`${session.userId}-${session.businessId}-${location.pathname}`}
            session={session.tutorial}
            ready={query.isSuccess}
          />
          <Link
            to="/notifications"
            aria-label={`Notifikasi${unread === null ? ', belum dimuat' : `, ${unread} belum dibaca`}`}
            className="relative flex size-11 shrink-0 items-center justify-center rounded-control text-action"
          >
            <Bell size={22} />
            {unread !== null && unread > 0 && (
              <span className="absolute right-0 top-0 rounded-full bg-accent px-1.5 text-xs font-bold text-on-accent">
                {unread}
              </span>
            )}
          </Link>
          <Link
            to="/settings"
            aria-label="Profil pemilik contoh"
            className="flex size-11 shrink-0 items-center justify-center rounded-full bg-accent-soft font-bold text-accent-ink"
          >
            PC
          </Link>
          <span className="hidden text-xs font-bold xl:block">Pemilik Contoh</span>
        </div>
      </header>
      <main
        id="main-content"
        tabIndex={-1}
        className={cn('owner-main', location.pathname === '/ai-agent' && 'chat-scene')}
        key={`${session.userId}-${session.businessId}`}
      >
        <Outlet />
      </main>
      <nav
        aria-label="Navigasi bawah"
        className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-stroke bg-surface pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        {mobileNavigation.map(({ to, label, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            aria-current={active(to) ? 'page' : undefined}
            className={cn(
              'flex min-h-[68px] flex-col items-center justify-center gap-1 text-[10px]',
              active(to) ? 'font-bold text-action' : 'text-muted-ink',
            )}
          >
            {to === '/ai-agent' ? (
              <img
                src={taki}
                alt=""
                className="size-8 rounded-full bg-accent-soft object-contain"
              />
            ) : (
              <Icon size={22} />
            )}
            {label === 'Harga bahan'
              ? 'Harga'
              : label === 'Stok dapur'
                ? 'Stok'
                : label === 'Rencana belanja'
                  ? 'Rencana'
                  : label}
          </Link>
        ))}
      </nav>
      {logout && (
        <ConfirmDialog
          title="Keluar dari simulasi?"
          confirmLabel="Ya, keluar"
          onClose={() => setLogout(false)}
          onConfirm={leave}
        >
          Isian yang belum disimpan akan ditutup. Kamu bisa membuka kembali latihan dari galeri.
        </ConfirmDialog>
      )}
    </div>
  )
}
