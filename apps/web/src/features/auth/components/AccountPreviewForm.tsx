import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowRight, Check, FlaskConical } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { LinkButton } from '@/components/shared/LinkButton'
import { PasswordField } from './PasswordField'
import { accountPreviewSchema, type AccountPreviewValues } from '../schemas'

type AccountPreviewFormProps = { mode: AccountPreviewValues['mode'] }

export function AccountPreviewForm({ mode }: AccountPreviewFormProps) {
  const isRegister = mode === 'register'
  const [isPreviewComplete, setIsPreviewComplete] = useState(false)
  const hasSubmitted = useRef(false)
  const successRef = useRef<HTMLHeadingElement>(null)
  const {
    register,
    handleSubmit,
    resetField,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm<AccountPreviewValues>({
    resolver: zodResolver(accountPreviewSchema),
    defaultValues: { mode, name: '', email: '', password: '', confirmPassword: '' },
  })

  useEffect(() => {
    if (isPreviewComplete) successRef.current?.focus({ preventScroll: true })
    else if (hasSubmitted.current) setFocus(isRegister ? 'name' : 'email')
  }, [isPreviewComplete, isRegister, setFocus])

  function handlePreview() {
    // Tidak membuka sesi, mengirim kredensial, atau menyimpan kata sandi dalam pratinjau.
    resetField('password')
    resetField('confirmPassword')
    hasSubmitted.current = true
    setIsPreviewComplete(true)
  }

  return (
    <>
      <div className="my-5 flex items-start gap-2 text-xs text-muted-ink">
        <FlaskConical size={19} className="mt-0.5 shrink-0" aria-hidden="true" />
        <p>
          <strong>Mode simulasi.</strong> Coba formulir dengan data fiktif. Akun dan sesi login
          belum terhubung.
        </p>
      </div>
      {isPreviewComplete ? (
        <section className="rounded-panel border border-stroke p-5 sm:p-6">
          <span className="inline-flex rounded-full bg-success-soft p-3 text-success">
            <Check size={24} aria-hidden="true" />
          </span>
          <h2
            ref={successRef}
            tabIndex={-1}
            className="mt-4 text-xl focus:outline-none focus:shadow-none"
          >
            Isian simulasi sudah valid
          </h2>
          <p role="status" className="mt-3 text-muted-ink">
            {isRegister ? 'Belum ada akun yang dibuat.' : 'Belum ada sesi login yang dibuka.'} Kamu
            bisa melanjutkan ke kalkulator dengan data contoh.
          </p>
          <div className="mt-6 grid gap-3">
            <LinkButton to="/">
              Buka simulasi belanja <ArrowRight size={18} aria-hidden="true" />
            </LinkButton>
            <LinkButton to={isRegister ? '/onboarding' : '/demo'} variant="secondary">
              {isRegister ? 'Coba profil usaha baru' : 'Jelajahi seluruh tampilan'}
            </LinkButton>
            <Button variant="secondary" onClick={() => setIsPreviewComplete(false)}>
              Ubah isian
            </Button>
          </div>
        </section>
      ) : (
        <form noValidate onSubmit={handleSubmit(handlePreview)} aria-busy={isSubmitting}>
          <fieldset disabled={isSubmitting} className="min-w-0 space-y-5">
            <legend className="sr-only">
              {isRegister ? 'Formulir daftar simulasi' : 'Formulir masuk simulasi'}
            </legend>
            {isRegister && (
              <div>
                <label htmlFor="account-name" className="mb-2 block text-sm font-bold">
                  Nama pemilik
                </label>
                <Input
                  id="account-name"
                  autoComplete="name"
                  placeholder="Nama kamu"
                  required
                  {...register('name')}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? 'account-name-error' : undefined}
                />
                {errors.name && (
                  <p id="account-name-error" className="mt-2 text-sm text-danger">
                    {errors.name.message}
                  </p>
                )}
              </div>
            )}
            <div>
              <label htmlFor="account-email" className="mb-2 block text-sm font-bold">
                Email
              </label>
              <Input
                id="account-email"
                type="email"
                inputMode="email"
                autoComplete="email"
                autoCapitalize="none"
                spellCheck={false}
                placeholder="pemilik@example.com"
                required
                {...register('email')}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'account-email-error' : undefined}
              />
              {errors.email && (
                <p id="account-email-error" className="mt-2 text-sm text-danger">
                  {errors.email.message}
                </p>
              )}
            </div>
            <PasswordField
              id="account-password"
              label="Kata sandi"
              placeholder="Masukkan kata sandi contoh"
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              required
              {...register('password')}
              error={errors.password?.message}
            />
            {isRegister && (
              <PasswordField
                id="account-confirm-password"
                label="Konfirmasi kata sandi"
                placeholder="Ulangi kata sandi contoh"
                autoComplete="new-password"
                required
                {...register('confirmPassword')}
                error={errors.confirmPassword?.message}
              />
            )}
            <Button type="submit" isLoading={isSubmitting} className="w-full">
              {isSubmitting ? 'Memeriksa…' : isRegister ? 'Coba daftar' : 'Coba masuk'}
              <ArrowRight size={18} aria-hidden="true" />
            </Button>
          </fieldset>
        </form>
      )}
      <p className="mt-6 text-center text-sm text-muted-ink">
        {isRegister ? 'Sudah punya akun?' : 'Belum punya akun?'}{' '}
        <Link
          to={isRegister ? '/login' : '/register'}
          className="inline-flex min-h-11 items-center font-bold text-link underline decoration-transparent underline-offset-4 hover:decoration-current focus:decoration-current"
        >
          {isRegister ? 'Masuk' : 'Daftar sekarang'}
        </Link>
      </p>
      {!isRegister && (
        <LinkButton to="/forgot-password" variant="ghost" className="w-full text-sm">
          Lupa kata sandi?
        </LinkButton>
      )}
    </>
  )
}
