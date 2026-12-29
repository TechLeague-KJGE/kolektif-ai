import { AuthLayout } from '@/layouts/AuthLayout'
import { PageHeading } from '@/components/shared/PageHeading'
import takiGreeting from '@/assets/takita/mascot/taki-daftar.png'
import takiPeek from '@/assets/takita/mascot/taki-sapa.png'
import { AccountPreviewForm } from '../components/AccountPreviewForm'

// L02 · A01 · Figma 03. Sesi Supabase dan pengalihan berdasarkan akses adalah tahap integrasi.
export function LoginPage() {
  return (
    <AuthLayout
      illustration={takiGreeting}
      topIllustration={takiPeek}
      heading="Selamat datang kembali!"
      description="Cek bahan yang mulai menipis sebelum belanja hari ini."
    >
      <PageHeading title="Masuk" className="text-[28px] sm:text-[32px]">
        Masuk ke Takita
      </PageHeading>
      <AccountPreviewForm mode="login" />
    </AuthLayout>
  )
}
