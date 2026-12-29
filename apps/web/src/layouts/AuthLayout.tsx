import type { PropsWithChildren } from 'react'
import { Link } from 'react-router-dom'
import { TakitaLogo } from '@/components/shared/TakitaLogo'
import { SkipLink } from '@/components/shared/SkipLink'

type AuthLayoutProps = PropsWithChildren<{
  illustration: string
  heading: string
  description: string
  topIllustration?: string
}>

export function AuthLayout({
  illustration,
  heading,
  description,
  children,
  topIllustration,
}: AuthLayoutProps) {
  return (
    <div className="min-h-dvh bg-surface">
      <SkipLink />
      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto grid min-h-dvh max-w-[1280px] md:grid-cols-[43%_57%]"
      >
        <aside className="flex flex-col rounded-b-banner bg-brand-panel p-6 md:rounded-r-banner md:p-10">
          <Link to="/welcome" aria-label="Takita · halaman awal">
            <TakitaLogo />
          </Link>
          <div className="mx-auto mt-8 max-w-sm text-center md:mt-20">
            <h2 className="text-2xl sm:text-[30px]">{heading}</h2>
            <p className="mx-auto mt-4 max-w-xs text-muted-ink">{description}</p>
          </div>
          <img
            src={illustration}
            width={1254}
            height={1254}
            alt=""
            className="mx-auto mb-6 mt-auto hidden w-full max-w-[380px] object-contain pt-12 md:block"
          />
        </aside>
        <div className="auth-form flex min-w-0 flex-col justify-center px-5 py-10 sm:px-12 lg:px-20">
          {topIllustration && (
            <div className="mx-auto hidden h-[150px] w-56 overflow-hidden md:block">
              <img src={topIllustration} alt="" className="w-full object-contain" />
            </div>
          )}
          <div className="mx-auto w-full max-w-[460px] rounded-panel border border-stroke bg-surface p-5 shadow-panel sm:p-8">
            {topIllustration && (
              <div className="mb-5 flex justify-center">
                <TakitaLogo />
              </div>
            )}
            {children}
          </div>
          <Link
            to="/welcome"
            className="mx-auto mt-5 inline-flex min-h-11 items-center text-sm text-link"
          >
            Kembali ke halaman awal
          </Link>
        </div>
      </main>
    </div>
  )
}
