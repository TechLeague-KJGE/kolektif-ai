import {
  ArrowRight,
  ChartNoAxesCombined,
  ClipboardList,
  Play,
  Sparkles,
  Wallet,
} from 'lucide-react'
import { LinkButton } from '@/components/shared/LinkButton'
import { PageHeading } from '@/components/shared/PageHeading'
import hero from '@/assets/takita/mascot/taki-hero.png'
import clouds from '@/assets/takita/decor/hero-awan.svg'
import underline from '@/assets/takita/decor/hero-aksen.svg'
import shadow from '@/assets/takita/decor/hero-bayangan.svg'

const benefits = [
  {
    icon: ClipboardList,
    title: 'Tahu stok yang kurang',
    description:
      'Catat bahan dan pemakaian dapur. Lihat apa yang perlu disiapkan untuk jualan berikutnya.',
  },
  {
    icon: ChartNoAxesCombined,
    title: 'Pantau harga bahan',
    description:
      'Baca riwayat dan perkiraan harga 7 hari, beserta sumber dan alasan saat data tersedia.',
  },
  {
    icon: Wallet,
    title: 'Belanja sesuai anggaran',
    description: 'Tinjau kebutuhan, biaya bahan, dan ongkir. Keputusan belanja tetap di tanganmu.',
  },
]

// L01 · A01–A02 · Figma 01. Angka operasional hanya ada di halaman simulasi.
export function LandingPage() {
  return (
    <>
      <section className="relative isolate">
        <img
          src={clouds}
          width={1280}
          height={290}
          alt=""
          className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 hidden h-auto w-full md:block"
        />
        <div className="mx-auto grid max-w-[1188px] items-center gap-6 px-4 pb-10 pt-10 sm:px-6 md:grid-cols-[1.12fr_1fr] md:gap-0 md:pb-16 md:pt-12 lg:min-h-[650px]">
          <div className="relative z-10">
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-action/15 bg-surface/80 px-4 py-2 text-sm font-bold text-action-hover">
              <Sparkles size={17} aria-hidden="true" />
              Asisten AI untuk UMKM kuliner
            </p>
            <PageHeading
              title="Belanja lebih terencana"
              className="text-[32px] leading-[1.35] tracking-[-0.052em] sm:text-[44px] lg:text-[59px]"
            >
              <span className="block">Belanja warung,</span>
              <span className="mt-1 block text-action sm:text-[40px] lg:text-[54px]">
                nggak perlu{' '}
                <span className="relative inline-block">
                  nebak
                  <img
                    src={underline}
                    width={174}
                    height={16}
                    alt=""
                    className="pointer-events-none absolute -bottom-1 left-0 -z-10 h-auto w-full"
                  />
                </span>{' '}
                lagi.
              </span>
            </PageHeading>
            <p className="mt-6 max-w-[530px] text-base leading-relaxed text-muted-ink sm:text-lg lg:text-[23px] lg:leading-[35px]">
              Taki bantu kamu cek stok, pantau harga, dan hitung kebutuhan bahan sesuai jumlah porsi
              yang kamu jual.
            </p>
            <div className="mt-8 flex flex-col gap-3 min-[400px]:flex-row">
              <LinkButton to="/demo" variant="marketing" className="px-7">
                Coba Takita <ArrowRight size={18} aria-hidden="true" />
              </LinkButton>
              <LinkButton
                to="/how-it-works"
                variant="secondary"
                className="rounded-full border-stroke px-6"
              >
                <Play size={17} aria-hidden="true" />
                Lihat cara kerja
              </LinkButton>
            </div>
            <p className="mt-5 text-sm text-muted-ink">
              Mulai dari harga bahan. Lengkapi data dapur saat kamu siap.
            </p>
          </div>
          <div className="relative mx-auto w-full max-w-[330px] md:max-w-[505px]">
            <img
              src={shadow}
              alt=""
              className="pointer-events-none absolute inset-x-[12%] bottom-0 -z-10 w-3/4"
            />
            <img
              src={hero}
              width={1254}
              height={1254}
              alt="Taki, asisten Takita, membawa daftar belanja di depan ponsel"
              fetchPriority="high"
              className="h-auto w-full object-contain"
            />
          </div>
        </div>
      </section>
      <section aria-labelledby="benefits-title" className="bg-surface px-4 py-12 sm:px-6 sm:py-16">
        <div className="mx-auto max-w-[1140px]">
          <p className="text-center text-sm font-bold text-accent-ink">
            Teman merencanakan belanja
          </p>
          <h2 id="benefits-title" className="mt-2 text-center text-[23px] sm:text-[28px]">
            Lebih jelas sebelum ke pasar.
          </h2>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {benefits.map(({ icon: Icon, title, description }) => (
              <article key={title} className="takita-panel">
                <span className="inline-flex rounded-control bg-blue-soft p-3 text-action">
                  <Icon size={24} aria-hidden="true" />
                </span>
                <h3 className="mt-5 text-lg">{title}</h3>
                <p className="mt-3 leading-relaxed text-muted-ink">{description}</p>
              </article>
            ))}
          </div>
          <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-panel bg-accent-soft p-5 sm:flex-row sm:items-center sm:p-6">
            <div>
              <h3 className="text-lg">Penasaran dengan hitungannya?</h3>
              <p className="mt-1 text-muted-ink">
                Coba kalkulator dengan data contoh, tanpa perlu akun.
              </p>
            </div>
            <LinkButton to="/" variant="secondary" className="w-full shrink-0 sm:w-auto">
              Buka simulasi belanja <ArrowRight size={18} aria-hidden="true" />
            </LinkButton>
          </div>
        </div>
      </section>
    </>
  )
}
