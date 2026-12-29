import type { Workspace } from '@/features/businesses/schemas'

function seed(id: string, name: string, stock: number): Workspace {
  const ingredients: Workspace['ingredients'] = [
    {
      id: 'chicken',
      name: 'Ayam ras',
      unit: 'kg',
      stock,
      daily: 1.5,
      reserve: 0,
      minimum: 3,
      capacity: 18,
      shelfDays: 3,
      alerts: true,
    },
    {
      id: 'chili',
      name: 'Cabai merah',
      unit: 'kg',
      stock: 0.4,
      daily: 0.4,
      reserve: 0,
      minimum: 1,
      capacity: 5,
      shelfDays: 7,
      alerts: true,
    },
    {
      id: 'rice',
      name: 'Beras',
      unit: 'kg',
      stock: 12,
      daily: 3,
      reserve: 2,
      minimum: 5,
      capacity: 50,
      shelfDays: 30,
      alerts: true,
    },
    {
      id: 'oil',
      name: 'Minyak goreng',
      unit: 'liter',
      stock: 3,
      daily: 0.5,
      reserve: 0.5,
      minimum: 1,
      capacity: 10,
      shelfDays: 30,
      alerts: true,
    },
  ]
  return {
    profile: {
      id,
      name,
      kind: 'Warung makan',
      city: 'Karawang',
      market: 'Pasar Johar',
      timezone: 'Asia/Jakarta',
      budget: 700000,
    },
    revision: 1,
    ingredients,
    recipes: [
      {
        id: 'nasi-ayam',
        name: 'Nasi ayam',
        lines: [
          { ingredientId: 'chicken', quantity: 0.07 },
          { ingredientId: 'rice', quantity: 0.1 },
          { ingredientId: 'oil', quantity: 0.01 },
        ],
      },
      {
        id: 'ayam-bakar',
        name: 'Ayam bakar',
        lines: [
          { ingredientId: 'chicken', quantity: 0.12 },
          { ingredientId: 'chili', quantity: 0.02 },
        ],
      },
    ],
    orders: [],
    quotes: ingredients.map((item, index) => ({
      id: `quote-${item.id}`,
      ingredientId: item.id,
      supplier: 'Toko Segar Contoh',
      price: [38500, 56000, 14000, 18000][index],
      shipping: 0,
      arrival: '2026-12-25T07:00',
      validUntil: '2026-12-25T23:59',
    })),
    plans: [],
    receipts: [],
    runs: [],
    readNotifications: [],
    movements: ingredients.map((item) => ({
      id: `initial-${item.id}`,
      ingredientId: item.id,
      name: item.name,
      unit: item.unit,
      kind: 'initial',
      quantity: item.stock,
      before: 0,
      after: item.stock,
      reason: 'Saldo awal latihan',
      time: '2026-12-25T06:00',
      receiptId: null,
    })),
  }
}
export function createWorkspaces(): Record<string, Workspace> {
  return {
    melati: seed('melati', 'Warung Melati', 2),
    kenanga: seed('kenanga', 'Dapur Kenanga', 7),
  }
}
