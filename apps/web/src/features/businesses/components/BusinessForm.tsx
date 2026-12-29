import { EditorForm } from '@/components/shared/EditorForm'
import type { Profile } from '../schemas'

export function BusinessForm({
  profile,
  onSave,
  onCancel,
  submitLabel,
}: {
  profile?: Profile
  onSave: (profile: Profile) => Promise<unknown>
  onCancel?: () => void
  submitLabel?: string
}) {
  return (
    <EditorForm
      fields={[
        { name: 'name', label: 'Nama usaha', value: profile?.name, fullWidth: true },
        {
          name: 'kind',
          label: 'Jenis usaha',
          type: 'select',
          value: profile?.kind ?? 'Warung makan',
          options: ['Warung makan', 'Katering', 'Kedai minuman', 'Toko roti'].map((value) => ({
            value,
            label: value,
          })),
        },
        {
          name: 'market',
          label: 'Pasar acuan',
          value: profile?.market ?? 'Pasar Johar',
          hint: 'Seri harga latihan tersedia untuk Pasar Johar dan Pasar Klari, Karawang.',
        },
        {
          name: 'city',
          label: 'Kabupaten / kota',
          value: profile?.city ?? 'Karawang',
          fullWidth: true,
        },
        {
          name: 'timezone',
          label: 'Zona waktu',
          type: 'select',
          value: profile?.timezone ?? 'Asia/Jakarta',
          options: ['Asia/Jakarta', 'Asia/Makassar', 'Asia/Jayapura'].map((value) => ({
            value,
            label: value,
          })),
        },
        {
          name: 'budget',
          label: 'Anggaran mingguan (Rp)',
          type: 'number',
          optional: true,
          step: 1,
          value: profile?.budget ?? '',
          hint: 'Kosong berarti belum ditetapkan. Periode latihan 21–27 Desember 2026.',
        },
      ]}
      submitLabel={submitLabel ?? (profile ? 'Simpan profil usaha' : 'Simpan dan buka beranda')}
      onCancel={onCancel}
      onSave={(values) =>
        onSave({
          id: profile?.id ?? crypto.randomUUID(),
          name: values.name.trim(),
          kind: values.kind,
          city: values.city.trim(),
          market: values.market.trim(),
          timezone: values.timezone as Profile['timezone'],
          budget: values.budget === '' ? null : Number(values.budget),
        })
      }
    />
  )
}
