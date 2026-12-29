import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { AuthLayout } from '@/layouts/AuthLayout'
import { PageHeading } from '@/components/shared/PageHeading'
import { EditorForm } from '@/components/shared/EditorForm'
import { Notice } from '@/components/shared/WorkspaceUi'
import { LinkButton } from '@/components/shared/LinkButton'
import { Button } from '@/components/ui/button'
import { PasswordField } from '../components/PasswordField'
import taki from '@/assets/takita/mascot/taki-bingung.png'
import happy from '@/assets/takita/mascot/taki-daftar.png'
import { TakitaLogo } from '@/components/shared/TakitaLogo'

const resetSchema = z
  .object({
    password: z.string().min(1, 'Isi kata sandi contoh.'),
    confirmation: z.string().min(1, 'Ulangi kata sandi.'),
  })
  .refine((v) => v.password === v.confirmation, {
    path: ['confirmation'],
    message: 'Kata sandi belum sama.',
  })
export function RecoveryPage() {
  const [stage, setStage] = useState<'email' | 'sent' | 'reset' | 'expired' | 'done'>('email')
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<z.infer<typeof resetSchema>>({ resolver: zodResolver(resetSchema) })
  if (stage === 'sent')
    return (
      <main className="mx-auto my-8 max-w-xl rounded-panel border border-stroke bg-surface px-6 py-10 text-center shadow-panel">
        <div className="flex justify-center">
          <TakitaLogo />
        </div>
        <img src={happy} alt="" className="mx-auto my-8 size-56 object-contain" />
        <PageHeading title="Pemulihan akun" className="text-3xl">
          Cek email kamu
        </PageHeading>
        <p className="mx-auto mt-5 max-w-sm text-muted-ink">
          Contoh respons: jika akun terdaftar, tautan untuk mengatur ulang kata sandi akan dikirim
          ke emailmu.
        </p>
        <p className="mt-3 text-xs text-muted-ink">Mode simulasi · tidak ada email yang dikirim.</p>
        <LinkButton to="/login" className="mt-8 w-full">
          Kembali ke halaman masuk
        </LinkButton>
        <Button variant="ghost" className="mt-3" onClick={() => setStage('email')}>
          Ubah alamat email
        </Button>
        <details className="mt-5 text-left">
          <summary className="cursor-pointer text-sm text-link">Pratinjau kondisi tautan</summary>
          <div className="mt-4 grid gap-3">
            <Button onClick={() => setStage('reset')}>Pratinjau tautan valid</Button>
            <Button variant="secondary" onClick={() => setStage('expired')}>
              Pratinjau tautan kedaluwarsa
            </Button>
          </div>
        </details>
      </main>
    )
  return (
    <AuthLayout
      illustration={taki}
      heading="Tenang, Taki bantu."
      description="Gunakan email yang terhubung dengan akun Takita milikmu."
    >
      <PageHeading title="Pemulihan akun" className="text-3xl">
        Lupa kata sandi?
      </PageHeading>
      <div className="my-6">
        <Notice>
          Mode simulasi. Tidak ada email yang dikirim dan tidak ada kata sandi akun yang diubah.
        </Notice>
      </div>
      {stage === 'email' && (
        <EditorForm
          fields={[{ name: 'email', label: 'Email akun contoh', type: 'email' }]}
          submitLabel="Coba pemulihan"
          onSave={async () => setStage('sent')}
        />
      )}
      {stage === 'expired' && (
        <div className="space-y-4">
          <Notice danger>Tautan contoh kedaluwarsa. Minta tautan baru untuk melanjutkan.</Notice>
          <Button onClick={() => setStage('email')}>Minta tautan baru</Button>
        </div>
      )}
      {stage === 'reset' && (
        <form
          noValidate
          className="space-y-5"
          onSubmit={handleSubmit(() => {
            reset({ password: '', confirmation: '' })
            setStage('done')
          })}
        >
          <PasswordField
            id="recovery-password"
            label="Kata sandi baru contoh"
            autoComplete="new-password"
            {...register('password')}
            error={errors.password?.message}
          />
          <PasswordField
            id="recovery-confirmation"
            label="Ulangi kata sandi baru"
            autoComplete="new-password"
            {...register('confirmation')}
            error={errors.confirmation?.message}
          />
          <Button type="submit">Periksa sandi contoh</Button>
        </form>
      )}
      {stage === 'done' && (
        <Notice>
          Konfirmasi sandi cocok. Simulasi selesai; kata sandi akun asli tidak berubah.
        </Notice>
      )}
      <LinkButton to="/login" variant="ghost" className="mt-6">
        Kembali ke Masuk
      </LinkButton>
    </AuthLayout>
  )
}
