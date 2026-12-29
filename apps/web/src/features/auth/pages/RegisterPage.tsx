import { AuthLayout } from '@/layouts/AuthLayout'
import { PageHeading } from '@/components/shared/PageHeading'
import takiList from '@/assets/takita/mascot/taki-sapa.png'
import { AccountPreviewForm } from '../components/AccountPreviewForm'

// L03 · A01 · Figma 02. Pratinjau formulir tidak membuat akun atau profil usaha.
export function RegisterPage() {
  return (
    <AuthLayout
      illustration={takiList}
      heading="Yuk, kenalan dengan Taki!"
      description="Atur stok dan rencanakan belanja untuk warungmu di satu tempat."
    >
      <PageHeading title="Daftar" className="text-[28px] sm:text-[32px]">
        Buat akun Takita
      </PageHeading>
      <AccountPreviewForm mode="register" />
    </AuthLayout>
  )
}
