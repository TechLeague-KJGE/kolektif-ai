import { beforeEach, describe, expect, it } from 'vitest'
import {
  applyCommand,
  createBusiness,
  readWorkspace,
  resetWorkspaces,
  listBusinesses,
  getOnboardingMenus,
} from './workspace-service.mock'
import type { WorkspaceCommand } from '@/features/businesses/commands'
import { availableBudget } from '@/features/businesses/lib/workspace'

beforeEach(resetWorkspaces)
function preparePlan() {
  const chicken = readWorkspace('kenanga').ingredients.find((i) => i.id === 'chicken')!
  applyCommand('kenanga', {
    type: 'ingredient',
    ingredient: { ...chicken, daily: 3.5, reserve: 3.5 },
    reason: 'Acuan latihan A07',
  })
  applyCommand('kenanga', {
    type: 'order',
    order: {
      id: 'order-50',
      recipeId: 'nasi-ayam',
      label: 'Pesanan contoh',
      portions: 50,
      readyAt: '2026-12-26T11:00',
      status: 'active',
    },
  })
  return applyCommand('kenanga', {
    type: 'plan',
    id: 'plan-test',
    version: 0,
    input: {
      start: '2026-12-25',
      days: 3,
      supplier: 'Pemasok contoh',
      arrival: '2026-12-25T07:00',
      shipping: 2500,
      lines: [
        { ingredientId: 'chicken', quantity: 10.5, price: 39000 },
        { ingredientId: 'rice', quantity: 24, price: 12000 },
      ],
    },
  }).plans[0]
}
describe('transaksi simulasi lintas fitur', () => {
  it('menyimpan hasil lima langkah beserta saldo awal sekali, dan menolak setup tidak valid secara atomik', () => {
    const profile = {
      ...readWorkspace('melati').profile,
      id: 'onboarding-test',
      name: 'Dapur Baru',
    }
    const menu = getOnboardingMenus()[2]
    const ingredients = menu.ingredients.map((i) => ({ ...i, stock: 2 }))
    const recipe = {
      id: 'new-recipe',
      name: menu.name,
      lines: ingredients.map((i) => ({ ingredientId: i.id, quantity: i.quantity })),
    }
    expect(() =>
      createBusiness(profile, {
        ingredients: [{ ...ingredients[0], stock: 30, capacity: 20 }],
        recipe,
      }),
    ).toThrow()
    expect(listBusinesses().some((p) => p.id === profile.id)).toBe(false)
    createBusiness(profile, { ingredients, recipe })
    const saved = readWorkspace(profile.id)
    expect(saved.ingredients.map((i) => i.stock)).toEqual([2, 2, 2])
    expect(saved.recipes[0]).toEqual(recipe)
    expect(saved.movements).toHaveLength(3)
    expect(saved.movements[0]).toMatchObject({ kind: 'initial', before: 0, after: 2, quantity: 2 })
    expect(() => createBusiness(profile, { ingredients, recipe })).toThrow('sudah dibuat')
    expect(readWorkspace(profile.id)).toEqual(saved)
    expect(readWorkspace('melati').ingredients[0].stock).toBe(2)
  })
  it('menolak pemakaian berlebih tanpa perubahan parsial dan mengisolasi dua usaha', () => {
    const changed = applyCommand('kenanga', {
      type: 'movement',
      ingredientId: 'chicken',
      quantity: 0.5,
      kind: 'usage',
      reason: 'Memasak',
    })
    expect(changed.ingredients[0].stock).toBe(6.5)
    expect(changed.movements[0]).toMatchObject({ before: 7, after: 6.5, quantity: -0.5 })
    expect(() =>
      applyCommand('kenanga', {
        type: 'movement',
        ingredientId: 'chicken',
        quantity: 8,
        kind: 'damage',
        reason: 'Rusak',
      }),
    ).toThrow('hanya 6.5')
    expect(readWorkspace('kenanga')).toEqual(changed)
    expect(readWorkspace('melati').ingredients[0].stock).toBe(2)
  })
  it('menyetujui tepat Rp700.000 tanpa menambah stok, menerima sebagian secara idempoten', () => {
    const plan = preparePlan()
    expect(plan.total).toBe(700000)
    expect(plan.issues).toEqual([])
    const approved = applyCommand('kenanga', {
      type: 'decision',
      id: plan.id,
      version: plan.version,
      decision: 'approve',
    })
    expect(approved.ingredients[0].stock).toBe(7)
    expect(approved.receipts).toHaveLength(0)
    const command: WorkspaceCommand = {
      type: 'receipt',
      id: 'receipt-one',
      planId: plan.id,
      time: '2026-12-25T10:15',
      shipping: 2500,
      lines: [{ ingredientId: 'chicken', quantity: 8, price: 39000 }],
    }
    const first = applyCommand('kenanga', command)
    expect(first.ingredients[0].stock).toBe(15)
    expect(first.receipts[0].total).toBe(314500)
    expect(first.movements[0].time).toBe(command.time)
    expect(first.plans[0].status).toBe('partial')
    expect(applyCommand('kenanga', command)).toEqual(first)
    expect(() => applyCommand('kenanga', { ...command, shipping: 0 })).toThrow('isi berbeda')
    const second = applyCommand('kenanga', {
      ...command,
      id: 'receipt-two',
      shipping: 0,
      lines: [{ ingredientId: 'chicken', quantity: 2.5, price: 39000 }],
    })
    expect(second.ingredients[0].stock).toBe(17.5)
    expect(second.receipts).toHaveLength(2)
    expect(second.plans[0].status).toBe('partial')
    expect(availableBudget(second)).toBe(288000)
  })
  it('menahan kelebihan Rp1, versi usang, dan data stok berubah', () => {
    const old = preparePlan()
    const revised = applyCommand('kenanga', {
      type: 'plan',
      id: old.id,
      version: old.version,
      input: { ...old, shipping: 2501 },
    }).plans[0]
    expect(revised.version).toBe(2)
    expect(revised.previousTotal).toBe(700000)
    expect(() =>
      applyCommand('kenanga', {
        type: 'decision',
        id: old.id,
        version: old.version,
        decision: 'approve',
      }),
    ).toThrow('Versi berubah')
    expect(() =>
      applyCommand('kenanga', {
        type: 'decision',
        id: old.id,
        version: revised.version,
        decision: 'approve',
      }),
    ).toThrow('kurang Rp1')
    applyCommand('kenanga', {
      type: 'movement',
      ingredientId: 'chicken',
      quantity: 0.5,
      kind: 'usage',
      reason: 'Memasak',
    })
    expect(() =>
      applyCommand('kenanga', {
        type: 'decision',
        id: old.id,
        version: revised.version,
        decision: 'approve',
      }),
    ).toThrow('berubah')
  })
  it('membatalkan seluruh penerimaan jika satu bahan melebihi sisa', () => {
    const plan = preparePlan()
    applyCommand('kenanga', {
      type: 'decision',
      id: plan.id,
      version: plan.version,
      decision: 'approve',
    })
    const before = readWorkspace('kenanga')
    expect(() =>
      applyCommand('kenanga', {
        type: 'receipt',
        id: 'invalid',
        planId: plan.id,
        time: '2026-12-25T09:00',
        shipping: 0,
        lines: [
          { ingredientId: 'chicken', quantity: 1, price: 39000 },
          { ingredientId: 'rice', quantity: 25, price: 12000 },
        ],
      }),
    ).toThrow('melebihi sisa')
    expect(readWorkspace('kenanga')).toEqual(before)
    expect(() =>
      applyCommand('melati', {
        type: 'decision',
        id: plan.id,
        version: plan.version,
        decision: 'approve',
      }),
    ).toThrow('tidak ditemukan')
  })
  it('menyimpan satu pesanan untuk ID sama dan satu draf untuk satu proses', () => {
    const order: WorkspaceCommand = {
      type: 'order',
      order: {
        id: 'same',
        recipeId: 'nasi-ayam',
        label: 'Tambahan',
        portions: 50,
        readyAt: '2026-12-26T11:00',
        status: 'active',
      },
    }
    applyCommand('melati', order)
    applyCommand('melati', order)
    expect(readWorkspace('melati').orders).toHaveLength(1)
    const run: WorkspaceCommand = {
      type: 'run',
      id: 'run-one',
      goal: 'Belanja',
      days: 3,
      orderIds: ['same', 'same'],
      scenario: 'clarification',
    }
    applyCommand('melati', run)
    applyCommand('melati', run)
    expect(readWorkspace('melati').runs).toHaveLength(1)
    applyCommand('melati', { type: 'continue-run', id: 'run-one', orderIds: ['same', 'same'] })
    applyCommand('melati', { type: 'finish-run', id: 'run-one' })
    applyCommand('melati', { type: 'finish-run', id: 'run-one' })
    const data = readWorkspace('melati')
    expect(data.plans).toHaveLength(1)
    expect(data.plans[0].lines.find((l) => l.ingredientId === 'chicken')?.extra).toBe(3.5)
    expect(data.ingredients[0].stock).toBe(2)
  })
  it('usaha baru kosong, anggaran kosong tetap null, dan data contoh tidak tersalin', () => {
    createBusiness({
      ...readWorkspace('melati').profile,
      id: 'new',
      name: 'Usaha baru',
      budget: null,
    })
    const data = readWorkspace('new')
    expect(data.ingredients).toEqual([])
    expect(data.recipes).toEqual([])
    expect(data.movements).toEqual([])
    expect(availableBudget(data)).toBeNull()
  })
})
