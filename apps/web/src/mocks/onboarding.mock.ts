import type { Ingredient } from '@/features/businesses/schemas'

const ingredient = (id: string, name: string, unit: Ingredient['unit'], quantity: number) => ({
  id,
  name,
  unit,
  quantity,
  stock: 0,
  daily: 0,
  reserve: 0,
  minimum: 0,
  capacity: 20,
  shelfDays: 3,
  alerts: true,
})
// Takaran latihan, harus ditinjau pemilik sebelum disimpan. Bukan rekomendasi AI.
export const onboardingMenus = [
  {
    id: 'nasi-goreng',
    name: 'Nasi goreng',
    ingredients: [
      ingredient('rice', 'Nasi putih matang', 'kg', 0.2),
      ingredient('egg', 'Telur ayam', 'buah', 1),
      ingredient('onion', 'Bawang merah', 'kg', 0.01),
      ingredient('garlic', 'Bawang putih', 'kg', 0.005),
      ingredient('oil', 'Minyak goreng', 'liter', 0.01),
      ingredient('chili', 'Cabai merah', 'kg', 0.005),
    ],
  },
  {
    id: 'mi-goreng',
    name: 'Mi goreng',
    ingredients: [
      ingredient('noodle', 'Mi', 'kg', 0.15),
      ingredient('egg', 'Telur ayam', 'buah', 1),
      ingredient('oil', 'Minyak goreng', 'liter', 0.01),
    ],
  },
  {
    id: 'ayam-geprek',
    name: 'Ayam geprek',
    ingredients: [
      ingredient('chicken', 'Ayam ras', 'kg', 0.15),
      ingredient('chili', 'Cabai merah', 'kg', 0.02),
      ingredient('oil', 'Minyak goreng', 'liter', 0.02),
    ],
  },
  {
    id: 'soto-ayam',
    name: 'Soto ayam',
    ingredients: [
      ingredient('chicken', 'Ayam ras', 'kg', 0.07),
      ingredient('onion', 'Bawang merah', 'kg', 0.01),
      ingredient('garlic', 'Bawang putih', 'kg', 0.005),
    ],
  },
  {
    id: 'bakso',
    name: 'Bakso',
    ingredients: [
      ingredient('meatball', 'Bakso sapi', 'kg', 0.1),
      ingredient('noodle', 'Mi', 'kg', 0.05),
      ingredient('garlic', 'Bawang putih', 'kg', 0.005),
    ],
  },
  {
    id: 'nasi-uduk',
    name: 'Nasi uduk',
    ingredients: [
      ingredient('rice', 'Beras', 'kg', 0.1),
      ingredient('egg', 'Telur ayam', 'buah', 1),
      ingredient('oil', 'Minyak goreng', 'liter', 0.01),
    ],
  },
]
