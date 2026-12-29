import { LinkButton } from '@/components/shared/LinkButton'
import { PageHeading } from '@/components/shared/PageHeading'
import greeting from '@/assets/takita/mascot/taki-sapa.png'
import worried from '@/assets/takita/mascot/taki-bingung.png'
import list from '@/assets/takita/mascot/taki-daftar.png'

const steps = [
  {
    image: greeting,
    title: 'Tentukan menu',
    description: 'Pilih menu jualan dan atur takaran bahan per porsi.',
  },
  {
    image: worried,
    title: 'Cek bahan',
    description: 'Catat stok di dapur. Taki membantu menghitung bahan yang masih kurang.',
  },
  {
    image: list,
    title: 'Rencanakan belanja',
    description: 'Cek perkiraan biaya dan sesuaikan dengan anggaran warungmu.',
  },
]
export function HowItWorksPage() {
  return (
    <div className="mx-auto max-w-[1240px] px-5 pb-12 pt-12 sm:pt-16">
      <div className="text-center">
        <PageHeading title="Cara kerja" className="text-[28px] sm:text-[36px]">
          Dari menu sampai daftar belanja
        </PageHeading>
        <p className="mt-4 text-muted-ink">Tiga cara Taki membantu kamu mengelola warung.</p>
      </div>
      <ol className="mt-14 grid gap-6 md:grid-cols-3">
        {steps.map((step) => (
          <li
            key={step.title}
            className="takita-panel flex flex-col items-center px-6 py-8 text-center"
          >
            <img
              src={step.image}
              alt=""
              width={200}
              height={200}
              className="size-44 object-contain"
            />
            <h2 className="mt-4 text-2xl">{step.title}</h2>
            <p className="mt-5 max-w-xs text-muted-ink">{step.description}</p>
          </li>
        ))}
      </ol>
      <div className="mt-12 text-center">
        <LinkButton to="/demo" variant="marketing">
          Coba Takita
        </LinkButton>
        <p className="mx-auto mt-6 max-w-xl text-sm text-muted-ink">
          Kamu tetap meninjau dan menyetujui rencana. Setelah belanja, catat barang datang agar stok
          dan laporan diperbarui.
        </p>
      </div>
    </div>
  )
}
