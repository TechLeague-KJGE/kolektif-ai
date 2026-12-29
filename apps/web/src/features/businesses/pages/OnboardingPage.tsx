import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useForm, useFieldArray } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Check, Plus, Trash2 } from 'lucide-react'
import { useBusiness } from '../BusinessContext'
import { createBusiness, getOnboardingMenus } from '../api/workspaceApi'
import { BusinessForm } from '../components/BusinessForm'
import { type Profile, moneySchema } from '../schemas'
import { onboardingIngredientSchema, type OnboardingMenu } from '../onboarding-schema'
import { ScreenHeading, Notice } from '@/components/shared/WorkspaceUi'
import { TakitaLogo } from '@/components/shared/TakitaLogo'
import { IngredientIcon } from '@/components/shared/IngredientIcon'
import { TakiTip } from '@/components/shared/TakiTip'
import { LinkButton } from '@/components/shared/LinkButton'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { EditorForm } from '@/components/shared/EditorForm'
import { isMockMode } from '@/lib/demo-api'
import taki from '@/assets/takita/mascot/taki-daftar.png'
import worried from '@/assets/takita/mascot/taki-bingung.png'
import greeting from '@/assets/takita/mascot/taki-sapa.png'
import nasi from '@/assets/takita/ingredients/nasi-goreng.png'
import mi from '@/assets/takita/ingredients/mi-goreng.png'
import ayam from '@/assets/takita/ingredients/ayam-geprek.png'
import soto from '@/assets/takita/ingredients/soto-ayam.png'
import bakso from '@/assets/takita/ingredients/bakso.png'
import uduk from '@/assets/takita/ingredients/nasi-uduk.png'

const menuImages: Record<string, string> = {
  'nasi-goreng': nasi,
  'mi-goreng': mi,
  'ayam-geprek': ayam,
  'soto-ayam': soto,
  bakso,
  'nasi-uduk': uduk,
}
const steps = [
  ['Profil usaha', 'Nama dan lokasi usahamu'],
  ['Menu jualan', 'Pilih satu menu andalan'],
  ['Kebutuhan bahan', 'Atur porsi dan takaran'],
  ['Stok awal', 'Catat bahan yang ada'],
  ['Anggaran', 'Tentukan batas belanja'],
]
const kitchenFormSchema = z.object({
  ingredients: z.array(onboardingIngredientSchema).min(1, 'Tambahkan minimal satu bahan.'),
  portions: z.number().int().min(1).max(10000),
})
type KitchenValues = z.infer<typeof kitchenFormSchema>

export function OnboardingPage() {
  const { enter } = useBusiness()
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [profile, setProfile] = useState<Profile>()
  const [menu, setMenu] = useState<OnboardingMenu>()
  const [kitchen, setKitchen] = useState<KitchenValues>({ ingredients: [], portions: 20 })
  const [custom, setCustom] = useState(false)
  const lock = useRef(false)
  const menus = useQuery({
    queryKey: ['onboarding-menus'],
    queryFn: ({ signal }) => getOnboardingMenus(signal),
    enabled: isMockMode,
    retry: false,
  })
  async function finish(budget: number | null, empty = false) {
    if (!profile || lock.current) return
    lock.current = true
    try {
      const created = await createBusiness(
        { ...profile, budget },
        {
          ingredients: empty ? [] : kitchen.ingredients,
          recipe:
            !empty && menu && kitchen.ingredients.length
              ? {
                  id: crypto.randomUUID(),
                  name: menu.name,
                  lines: kitchen.ingredients.map((i) => ({
                    ingredientId: i.id,
                    quantity: i.quantity,
                  })),
                }
              : null,
        },
      )
      enter('owner', created.id)
      navigate('/dashboard')
    } finally {
      lock.current = false
    }
  }
  return (
    <main className="onboarding-shell">
      <aside className="onboarding-sidebar">
        <Link to="/welcome" aria-label="Takita · halaman awal">
          <TakitaLogo />
        </Link>
        <ol className="mt-6 flex gap-2 md:flex-col md:gap-5">
          {steps.map(([title, detail], index) => (
            <li
              key={title}
              aria-current={step === index ? 'step' : undefined}
              className="flex flex-1 items-center gap-3 md:flex-none"
            >
              <span
                className={`flex size-10 shrink-0 items-center justify-center rounded-full border-2 ${index <= step ? 'border-white bg-action text-white ring-2 ring-action/20' : 'border-white bg-surface text-muted-ink'}`}
              >
                {index < step ? <Check size={18} /> : index + 1}
              </span>
              <span className="hidden md:block">
                <strong className="block text-sm">{title}</strong>
                <span className="text-xs text-muted-ink">{detail}</span>
              </span>
            </li>
          ))}
        </ol>
        <img
          src={step === 1 || step === 3 ? worried : step === 0 ? greeting : taki}
          alt=""
          className="mx-auto mt-auto hidden w-full max-w-[300px] object-contain pt-8 md:block"
        />
        <p className="mt-4 text-xs text-muted-ink">
          Data simulasi · muat ulang mengembalikan contoh awal
        </p>
      </aside>
      <section className="min-w-0 px-5 py-8 md:px-12 md:py-16">
        <p className="mb-3 text-sm font-bold text-action">Langkah {step + 1} dari 5</p>
        {!isMockMode ? (
          <Notice>Jalankan npm run dev:mock untuk mencoba profil awal.</Notice>
        ) : (
          <>
            <ScreenHeading
              title={
                [
                  'Kenalan dulu, yuk!',
                  'Apa menu jualanmu?',
                  'Cek kebutuhan bahan',
                  'Apa saja yang ada di dapur?',
                  'Atur anggaran belanja',
                ][step]
              }
              description={
                [
                  'Isi profil singkat supaya Taki bisa membantumu merencanakan belanja.',
                  'Pilih satu menu dulu. Takaran latihan bisa kamu ubah sesuai resep warungmu.',
                  'Ubah takaran contoh sesuai resep warungmu. Jumlah porsi hanya untuk pratinjau.',
                  'Isi stok yang masih tersedia dan pemakaian rutin per hari.',
                  'Tentukan berapa banyak yang ingin kamu belanjakan per minggu.',
                ][step]
              }
            />
            {step === 0 && (
              <BusinessForm
                profile={profile}
                submitLabel="Lanjut pilih menu"
                onSave={async (value) => {
                  setProfile(value)
                  setStep(1)
                }}
              />
            )}
            {step === 1 && (
              <>
                {menus.isPending && <Notice>Memuat pilihan menu…</Notice>}
                {menus.isError && (
                  <>
                    <Notice danger>{menus.error.message}</Notice>
                    <Button onClick={() => void menus.refetch()}>Coba lagi</Button>
                  </>
                )}
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                  {menus.data?.map((item) => (
                    <button
                      type="button"
                      key={item.id}
                      aria-pressed={menu?.id === item.id}
                      className={`relative rounded-panel border p-4 text-sm font-bold shadow-panel ${menu?.id === item.id ? 'border-action bg-blue-soft ring-1 ring-action' : 'border-stroke bg-surface'}`}
                      onClick={() => {
                        setMenu(item)
                        setKitchen({ ingredients: item.ingredients, portions: 20 })
                      }}
                    >
                      <img
                        src={menuImages[item.id]}
                        alt=""
                        className="mx-auto mb-3 size-24 object-contain"
                      />
                      {item.name}
                      {menu?.id === item.id && (
                        <Check size={20} className="absolute right-3 top-3 text-action" />
                      )}
                    </button>
                  ))}
                </div>
                <Button variant="ghost" className="my-4" onClick={() => setCustom(!custom)}>
                  <Plus size={16} />
                  Tambah menu sendiri
                </Button>
                {custom && (
                  <EditorForm
                    fields={[{ name: 'name', label: 'Nama menu' }]}
                    submitLabel="Pilih menu ini"
                    onSave={async (v) => {
                      setMenu({ id: 'custom', name: v.name, ingredients: [] })
                      setKitchen({ ingredients: [], portions: 20 })
                      setStep(2)
                    }}
                  />
                )}
                <div className="mt-8 flex justify-between gap-3">
                  <Button variant="secondary" onClick={() => setStep(0)}>
                    Kembali
                  </Button>
                  <Button disabled={!menu} onClick={() => setStep(2)}>
                    Cek bahan
                  </Button>
                </div>
                <Button
                  variant="ghost"
                  className="mt-3 text-sm"
                  onClick={() => {
                    setMenu(undefined)
                    setKitchen({ ingredients: [], portions: 20 })
                    setStep(4)
                  }}
                >
                  Isi dapur nanti, lanjut ke anggaran
                </Button>
              </>
            )}
            {(step === 2 || step === 3) && (
              <KitchenStep
                key={step}
                step={step}
                initial={kitchen}
                menu={menu}
                onBack={(v) => {
                  setKitchen(v)
                  setStep(step - 1)
                }}
                onNext={(v) => {
                  setKitchen(v)
                  setStep(step + 1)
                }}
              />
            )}
            {step === 4 && (
              <>
                <EditorForm
                  fields={[
                    {
                      name: 'budget',
                      label: 'Batas belanja per minggu (Rp)',
                      type: 'number',
                      optional: true,
                      step: 1,
                      value: profile?.budget ?? '',
                      hint: 'Awal minggu: Senin. Periode latihan 21–27 Desember 2026.',
                    },
                  ]}
                  submitLabel="Buka beranda"
                  onCancel={() => setStep(menu ? 3 : 1)}
                  onSave={async (v) => {
                    const budget = v.budget === '' ? null : moneySchema.parse(Number(v.budget))
                    await finish(budget)
                  }}
                />
                <div className="mt-6">
                  <TakiTip title="Bisa diubah kapan saja">
                    Taki akan membandingkan rencana belanja dengan batas ini. Kamu bisa mengubahnya
                    lagi di Pengaturan.
                  </TakiTip>
                </div>
              </>
            )}
            <p className="mt-5 text-xs text-muted-ink">
              Profil dan isian baru disimpan setelah memilih Buka beranda. Tidak membuat akun asli.
            </p>
            <LinkButton to="/demo" variant="ghost" className="mt-3 text-xs">
              Kembali ke galeri
            </LinkButton>
          </>
        )}
      </section>
    </main>
  )
}

function KitchenStep({
  step,
  initial,
  menu,
  onBack,
  onNext,
}: {
  step: number
  initial: KitchenValues
  menu?: OnboardingMenu
  onBack: (v: KitchenValues) => void
  onNext: (v: KitchenValues) => void
}) {
  const {
    register,
    control,
    handleSubmit,
    watch,
    getValues,
    formState: { errors },
  } = useForm<KitchenValues>({ resolver: zodResolver(kitchenFormSchema), defaultValues: initial })
  const { fields, append, remove } = useFieldArray({ control, name: 'ingredients' })
  const portions = watch('portions')
  const values = watch('ingredients')
  return (
    <form noValidate onSubmit={handleSubmit(onNext)}>
      {step === 2 && (
        <div className="mb-5 flex flex-wrap items-center gap-3 rounded-control bg-blue-soft p-3">
          <strong className="flex-1">{menu?.name}</strong>
          <label className="flex items-center gap-2 text-sm">
            Porsi
            <Input
              className="w-20"
              type="number"
              min={1}
              {...register('portions', { valueAsNumber: true })}
            />
          </label>
        </div>
      )}
      <div className="space-y-3">
        {fields.map((item, index) => (
          <div
            key={item.id}
            className="grid items-start gap-3 border-b border-stroke pb-4 sm:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1fr)]"
          >
            <div className="flex items-center gap-2 pt-2">
              <IngredientIcon name={item.name} />
              <div className="min-w-0">
                <label className="sr-only" htmlFor={`name-${index}`}>
                  Nama bahan {index + 1}
                </label>
                <Input
                  id={`name-${index}`}
                  className="border-0 px-1 text-sm"
                  {...register(`ingredients.${index}.name`)}
                />
                <select
                  aria-label={`Satuan ${item.name || index + 1}`}
                  className="min-h-11 bg-transparent text-xs"
                  {...register(`ingredients.${index}.unit`)}
                >
                  <option value="kg">kg</option>
                  <option value="liter">liter</option>
                  <option value="buah">buah</option>
                </select>
              </div>
            </div>
            {step === 2 ? (
              <>
                <label className="text-xs">
                  Per porsi
                  <Input
                    className="mt-2"
                    type="number"
                    min="0.001"
                    step="0.001"
                    {...register(`ingredients.${index}.quantity`, { valueAsNumber: true })}
                  />
                </label>
                <div className="flex items-center justify-between gap-2 pt-6">
                  <span className="text-sm font-bold">
                    {((values[index]?.quantity || 0) * (portions || 0)).toLocaleString('id-ID')}{' '}
                    {values[index]?.unit}
                  </span>
                  <Button
                    variant="ghost"
                    className="px-2"
                    aria-label={`Lepas ${item.name || 'bahan'}`}
                    onClick={() => remove(index)}
                  >
                    <Trash2 size={16} />
                  </Button>
                </div>
              </>
            ) : (
              <>
                <label className="text-xs">
                  Stok saat ini
                  <Input
                    className="mt-2"
                    type="number"
                    min="0"
                    step="0.001"
                    {...register(`ingredients.${index}.stock`, { valueAsNumber: true })}
                  />
                </label>
                <label className="text-xs">
                  Pemakaian per hari
                  <Input
                    className="mt-2"
                    type="number"
                    min="0"
                    step="0.001"
                    {...register(`ingredients.${index}.daily`, { valueAsNumber: true })}
                  />
                </label>
                <details className="sm:col-span-3">
                  <summary className="cursor-pointer text-xs text-link">
                    Penyimpanan {item.name}
                  </summary>
                  <div className="mt-3 grid grid-cols-2 gap-3">
                    <label className="text-xs">
                      Kapasitas ({values[index]?.unit})
                      <Input
                        type="number"
                        step="0.001"
                        {...register(`ingredients.${index}.capacity`, { valueAsNumber: true })}
                      />
                    </label>
                    <label className="text-xs">
                      Daya simpan (hari)
                      <Input
                        type="number"
                        {...register(`ingredients.${index}.shelfDays`, { valueAsNumber: true })}
                      />
                    </label>
                  </div>
                </details>
              </>
            )}
            {errors.ingredients?.[index] && (
              <p role="alert" className="text-sm text-danger sm:col-span-3">
                Periksa nama, takaran positif, stok tidak negatif, kapasitas, dan daya simpan.
              </p>
            )}
          </div>
        ))}
      </div>
      {step === 2 && (
        <Button
          variant="ghost"
          className="mt-3"
          onClick={() =>
            append({
              id: crypto.randomUUID(),
              name: '',
              unit: 'kg',
              quantity: 0.01,
              stock: 0,
              daily: 0,
              minimum: 0,
              reserve: 0,
              capacity: 20,
              shelfDays: 3,
              alerts: true,
            })
          }
        >
          <Plus size={16} />
          Tambah bahan
        </Button>
      )}
      {(errors.ingredients?.root || errors.portions || !fields.length) && (
        <p role="alert" className="mt-3 text-sm text-danger">
          Tambahkan minimal satu bahan dan isi jumlah porsi positif.
        </p>
      )}
      <div className="mt-8 flex justify-between gap-3">
        <Button variant="secondary" onClick={() => onBack(getValues())}>
          Kembali
        </Button>
        <Button type="submit">{step === 2 ? 'Lanjut isi stok' : 'Lanjut atur anggaran'}</Button>
      </div>
    </form>
  )
}
