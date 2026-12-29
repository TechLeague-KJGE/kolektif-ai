import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { ArrowUpRight, FlaskConical } from 'lucide-react'
import { TakitaLogo } from '@/components/shared/TakitaLogo'
import { LinkButton } from '@/components/shared/LinkButton'
import { SkipLink } from '@/components/shared/SkipLink'
import { cn } from '@/lib/utils'

const navigation = [
  { to: '/welcome', label: 'Beranda' },
  { to: '/how-it-works', label: 'Cara kerja' },
  { to: '/register', label: 'Daftar' },
]

export function PublicLayout() {
  const isLanding = useLocation().pathname === '/welcome'
  return (
    <div className="min-h-screen bg-surface">
      <SkipLink />
      <div className={isLanding ? 'bg-public-hero' : 'bg-surface'}>
        <header className="mx-auto max-w-[1188px] px-4 pt-4 sm:px-6 sm:pt-6">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-panel border border-white/80 bg-surface px-4 py-3 shadow-panel md:min-h-[86px] md:rounded-full md:px-7">
            <Link
              to="/welcome"
              aria-label="Takita · halaman awal"
              className="inline-flex rounded-control"
            >
              <TakitaLogo />
            </Link>
            <nav
              aria-label="Navigasi utama"
              className="order-3 flex w-full justify-center gap-2 border-t border-stroke pt-2 md:order-none md:w-auto md:gap-4 md:border-0 md:pt-0"
            >
              {navigation.map(({ to, label }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) =>
                    cn(
                      'inline-flex min-h-11 items-center rounded-control px-3 text-sm font-bold transition-colors motion-reduce:transition-none hover:bg-blue-soft md:text-base',
                      isActive ? 'bg-blue-soft text-action-hover' : 'text-muted-ink',
                    )
                  }
                >
                  {label}
                </NavLink>
              ))}
            </nav>
            <LinkButton to="/login" variant="marketing" className="px-5 md:px-7">
              Masuk
            </LinkButton>
          </div>
        </header>
        <main id="main-content" tabIndex={-1}>
          <Outlet />
        </main>
      </div>
      <footer className="border-t border-stroke bg-surface">
        <div className="mx-auto flex max-w-[1188px] flex-col gap-3 px-4 py-6 text-sm sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p className="text-muted-ink">Takita · Bantu hitung, kamu yang putuskan.</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span className="inline-flex items-center gap-2 text-muted-ink">
              <FlaskConical size={16} aria-hidden="true" />
              Pratinjau frontend
            </span>
            <Link
              to="/"
              className="inline-flex min-h-11 items-center gap-1 font-bold text-link hover:underline"
            >
              Coba simulasi belanja <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
