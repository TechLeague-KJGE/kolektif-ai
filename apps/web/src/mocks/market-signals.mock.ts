import type { MarketSignal, ReviewInput } from '@/features/market-review/schemas'

const signals: MarketSignal[] = [
  {
    id: 'distribution',
    version: 1,
    title: 'Pemeriksaan jadwal distribusi ayam',
    ingredient: 'chicken',
    city: 'Karawang',
    category: 'Distribusi',
    summary:
      'Contoh keterlambatan jalur distribusi. Konfirmasi jam kiriman dengan pemasok; belum ada bukti perubahan harga.',
    source: 'Dokumen latihan distribusi A',
    evidence:
      'DOKUMEN FIKTIF: Pada 25 Desember 2026, rute distribusi latihan A dijadwalkan diperiksa pukul 06.00–08.00. Cakupan latihan: ayam ras, Karawang. Dokumen ini hanya untuk menguji tampilan peninjauan; tidak melaporkan peristiwa nyata.',
    eventAt: '2026-12-25',
    publishedAt: '2026-12-24',
    expiresAt: '2026-12-28',
    status: 'pending',
    reason: '',
    reviewer: null,
    decidedAt: null,
  },
  {
    id: 'season',
    version: 1,
    title: 'Pantau pasokan cabai menjelang akhir tahun',
    ingredient: 'chili',
    city: 'Karawang',
    category: 'Kalender musiman',
    summary: 'Ilustrasi pemantauan permintaan musiman. Dampak harga belum dapat dipastikan.',
    source: 'Kalender latihan Takita',
    evidence:
      'DOKUMEN FIKTIF: Kalender pengujian akhir tahun 2026, periode 25–31 Desember. Bahan latihan: cabai merah. Perubahan permintaan adalah skenario contoh, bukan hasil observasi.',
    eventAt: '2026-12-25',
    publishedAt: '2026-12-23',
    expiresAt: '2026-12-31',
    status: 'verified',
    reason: 'Sumber latihan dan periode sudah diperiksa untuk contoh UI.',
    reviewer: 'Peninjau Contoh',
    decidedAt: '2026-12-24T10:00',
  },
  {
    id: 'old-weather',
    version: 1,
    title: 'Informasi cuaca lama',
    ingredient: 'chicken',
    city: 'Karawang',
    category: 'Cuaca',
    summary: 'Contoh yang sudah melewati masa berlaku.',
    source: 'Dokumen cuaca latihan',
    evidence:
      'DOKUMEN FIKTIF: Masa berlaku 1–5 Desember 2026. Tidak berlaku untuk periode latihan 25 Desember.',
    eventAt: '2026-12-01',
    publishedAt: '2026-12-01',
    expiresAt: '2026-12-05',
    status: 'expired',
    reason: 'Masa berlaku berakhir.',
    reviewer: null,
    decidedAt: null,
  },
]
export function readSignals() {
  return structuredClone(signals)
}
export function readActiveSignals(ingredient: string, city: string) {
  return structuredClone(
    signals.filter(
      (s) =>
        s.status === 'verified' &&
        s.city === city &&
        s.ingredient === ingredient &&
        s.expiresAt >= '2026-12-25',
    ),
  )
}
export function reviewSignal(input: ReviewInput) {
  const signal = signals.find((s) => s.id === input.id)
  if (!signal) throw new Error('Informasi tidak ditemukan.')
  if (signal.version !== input.version || signal.status !== 'pending')
    throw new Error('Informasi telah diputuskan. Muat hasil terbaru.')
  if (
    input.decision === 'verified' &&
    (!input.sourceReviewed || !signal.evidence || signal.expiresAt < '2026-12-25')
  )
    throw new Error('Periksa dokumen sumber dan masa berlaku dahulu.')
  Object.assign(signal, {
    status: input.decision,
    reason: input.reason,
    reviewer: 'Peninjau Contoh',
    decidedAt: '2026-12-25T09:00',
    version: signal.version + 1,
  })
  return structuredClone(signal)
}
