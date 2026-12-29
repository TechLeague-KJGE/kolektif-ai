import {
  commandSchema,
  type WorkspaceCommand,
  type PlanInput,
} from '@/features/businesses/commands'
import {
  profileSchema,
  workspaceSchema,
  type Workspace,
  type Profile,
  type ShoppingPlan,
} from '@/features/businesses/schemas'
import { availableBudget } from '@/features/businesses/lib/workspace'
import { createWorkspaces } from './workspace.mock'
import { initialKitchenSchema, type InitialKitchen } from '@/features/businesses/onboarding-schema'
import { onboardingMenus } from './onboarding.mock'

let database = createWorkspaces()
const receiptKeys = new Map<string, string>()
export const DEMO_DATE = '2026-12-25'
const timestamp = () => `${DEMO_DATE}T09:00`
const round = (n: number) => Math.round(n * 1000) / 1000
const unique = (ids: string[]) => new Set(ids).size === ids.length
function requireValue<T>(
  value: T | undefined,
  message = 'Data tidak ditemukan pada usaha ini.',
): T {
  if (value === undefined) throw new Error(message)
  return value
}
function validTime(value: string) {
  if (!Number.isFinite(Date.parse(value))) throw new Error('Tanggal dan waktu belum valid.')
}
export function resetWorkspaces() {
  database = createWorkspaces()
  receiptKeys.clear()
}
export function listBusinesses() {
  return Object.values(database).map((d) => structuredClone(d.profile))
}
export function readWorkspace(id: string) {
  return structuredClone(
    requireValue(database[id], 'Akses usaha tidak tersedia. Pilih usaha yang diizinkan.'),
  )
}
export function getOnboardingMenus() {
  return structuredClone(onboardingMenus)
}
export function createBusiness(input: Profile, initial?: InitialKitchen) {
  const profile = profileSchema.parse(input)
  const kitchen = initialKitchenSchema.parse(initial ?? { ingredients: [], recipe: null })
  if (database[profile.id]) throw new Error('Usaha ini sudah dibuat.')
  database[profile.id] = {
    profile,
    revision: 1,
    ingredients: kitchen.ingredients,
    recipes: kitchen.recipe ? [kitchen.recipe] : [],
    orders: [],
    quotes: [],
    plans: [],
    receipts: [],
    runs: [],
    movements: kitchen.ingredients.map((i) => ({
      id: crypto.randomUUID(),
      ingredientId: i.id,
      name: i.name,
      unit: i.unit,
      kind: 'initial',
      quantity: i.stock,
      before: 0,
      after: i.stock,
      reason: 'Stok awal dari onboarding',
      time: timestamp(),
      receiptId: null,
    })),
    readNotifications: [],
  }
  return profile
}
function extraNeed(
  data: Workspace,
  ingredientId: string,
  start: string,
  days: number,
  orderIds?: string[],
) {
  const end = new Date(`${start}T00:00:00Z`)
  end.setUTCDate(end.getUTCDate() + days)
  return round(
    data.orders
      .filter(
        (o) =>
          o.status === 'active' &&
          (!orderIds || orderIds.includes(o.id)) &&
          o.readyAt.slice(0, 10) >= start &&
          o.readyAt.slice(0, 10) < end.toISOString().slice(0, 10),
      )
      .reduce(
        (sum, order) =>
          sum +
          order.portions *
            (order.lines.find((l) => l.ingredientId === ingredientId)?.quantity ?? 0),
        0,
      ),
  )
}
function incoming(data: Workspace, ingredientId: string, start: string) {
  return data.plans
    .filter((p) => ['approved', 'partial'].includes(p.status) && p.arrival <= `${start}T08:00`)
    .reduce(
      (sum, p) =>
        sum +
        p.lines
          .filter((l) => l.ingredientId === ingredientId)
          .reduce((v, l) => v + l.quantity - l.received, 0),
      0,
    )
}
function buildPlan(
  data: Workspace,
  input: PlanInput,
  id: string,
  source: ShoppingPlan['source'],
  previous?: ShoppingPlan,
  orderIds?: string[],
): ShoppingPlan {
  validTime(input.arrival)
  validTime(input.start)
  if (!unique(input.lines.map((l) => l.ingredientId)))
    throw new Error('Bahan tidak boleh berulang dalam rencana.')
  const issues: string[] = []
  const selectedOrderIds =
    orderIds ??
    previous?.orderIds ??
    data.orders.filter((o) => o.status === 'active').map((o) => o.id)
  if (input.start < DEMO_DATE) issues.push('Periode mendahului tanggal latihan 25 Desember 2026.')
  if (input.arrival > `${input.start}T08:00`)
    issues.push('Kiriman tiba setelah awal produksi pukul 08.00. Sesuaikan jadwal.')
  const lines = input.lines.map((line) => {
    const item = requireValue(data.ingredients.find((i) => i.id === line.ingredientId))
    const extra = extraNeed(data, item.id, input.start, input.days, selectedOrderIds)
    const routine = round(item.daily * input.days)
    const required = round(
      Math.max(
        0,
        routine + extra + item.reserve - item.stock - incoming(data, item.id, input.start),
      ),
    )
    if (line.quantity < required)
      issues.push(`${item.name}: masih kurang ${round(required - line.quantity)} ${item.unit}.`)
    if (item.stock + line.quantity > item.capacity)
      issues.push(`${item.name}: melebihi kapasitas ${item.capacity} ${item.unit}.`)
    if (input.days > item.shelfDays)
      issues.push(
        `${item.name}: periode lebih panjang daripada daya simpan ${item.shelfDays} hari.`,
      )
    return {
      ...line,
      name: item.name,
      unit: item.unit,
      received: 0,
      stock: item.stock,
      routine,
      extra,
      reserve: item.reserve,
    }
  })
  const total = lines.reduce((sum, l) => sum + Math.ceil(l.quantity * l.price), input.shipping)
  const budget = availableBudget(data)
  if (budget !== null && total > budget)
    issues.push(`Dana tersedia kurang Rp${(total - budget).toLocaleString('id-ID')}.`)
  return {
    id,
    version: previous ? previous.version + 1 : 1,
    revision: data.revision,
    status: 'draft',
    createdAt: timestamp(),
    ...input,
    orderIds: selectedOrderIds,
    lines,
    total,
    issues,
    source,
    decisions: previous?.decisions ?? [],
    previousTotal: previous?.total ?? null,
  }
}
function addMovement(
  data: Workspace,
  ingredientId: string,
  quantity: number,
  kind: Workspace['movements'][number]['kind'],
  reason: string,
  receiptId: string | null = null,
  time = timestamp(),
) {
  const item = requireValue(data.ingredients.find((i) => i.id === ingredientId))
  const before = item.stock
  const after = round(before + quantity)
  if (after < 0)
    throw new Error(`Stok ${item.name} hanya ${before} ${item.unit}. Jumlah keluar terlalu besar.`)
  if (after > item.capacity)
    throw new Error(`${item.name} melebihi kapasitas ${item.capacity} ${item.unit}.`)
  item.stock = after
  data.movements.unshift({
    id: crypto.randomUUID(),
    ingredientId,
    name: item.name,
    unit: item.unit,
    kind,
    quantity,
    before,
    after,
    reason,
    time,
    receiptId,
  })
}

// Simulator layanan, bukan pemeriksaan kelayakan produksi. Semua perubahan atomik pada salinan.
export function applyCommand(businessId: string, input: WorkspaceCommand): Workspace {
  const command = commandSchema.parse(input)
  const data = readWorkspace(businessId)
  switch (command.type) {
    case 'profile':
      if (command.profile.id !== businessId) throw new Error('Usaha tidak cocok.')
      data.profile = command.profile
      data.revision++
      break
    case 'ingredient': {
      const item = command.ingredient
      if (
        data.ingredients.some(
          (i) =>
            i.id !== item.id &&
            i.name.toLowerCase() === item.name.toLowerCase() &&
            i.unit === item.unit,
        )
      )
        throw new Error('Bahan dengan nama dan satuan ini sudah ada.')
      const old = data.ingredients.find((i) => i.id === item.id)
      if (old && old.unit !== item.unit)
        throw new Error('Satuan bahan yang sudah tercatat tidak dapat diganti.')
      if (old) {
        const quantity = round(item.stock - old.stock)
        Object.assign(old, { ...item, stock: old.stock })
        if (quantity !== 0) addMovement(data, item.id, quantity, 'correction', command.reason)
      } else {
        data.ingredients.push({ ...item, stock: 0 })
        addMovement(data, item.id, item.stock, 'initial', command.reason)
      }
      data.revision++
      break
    }
    case 'movement':
      addMovement(data, command.ingredientId, -command.quantity, command.kind, command.reason)
      data.revision++
      break
    case 'recipe': {
      if (!unique(command.recipe.lines.map((l) => l.ingredientId)))
        throw new Error('Bahan resep tidak boleh ganda.')
      command.recipe.lines.forEach((l) =>
        requireValue(data.ingredients.find((i) => i.id === l.ingredientId)),
      )
      const old = data.recipes.findIndex((r) => r.id === command.recipe.id)
      if (old < 0) data.recipes.push(command.recipe)
      else data.recipes[old] = command.recipe
      data.revision++
      break
    }
    case 'order': {
      validTime(command.order.readyAt)
      const recipe = requireValue(data.recipes.find((r) => r.id === command.order.recipeId))
      const index = data.orders.findIndex((o) => o.id === command.order.id)
      const old = data.orders[index]
      const order = {
        ...command.order,
        lines: old?.recipeId === recipe.id ? old.lines : structuredClone(recipe.lines),
      }
      if (index < 0) data.orders.push(order)
      else data.orders[index] = order
      data.revision++
      break
    }
    case 'quote': {
      requireValue(data.ingredients.find((i) => i.id === command.quote.ingredientId))
      validTime(command.quote.validUntil)
      if (command.quote.arrival) validTime(command.quote.arrival)
      const index = data.quotes.findIndex((q) => q.id === command.quote.id)
      if (index < 0) data.quotes.push(command.quote)
      else data.quotes[index] = command.quote
      data.revision++
      break
    }
    case 'plan': {
      const old = data.plans.find((p) => p.id === command.id)
      if (old && (old.status !== 'draft' || old.version !== command.version))
        throw new Error('Versi berubah atau rencana sudah diputuskan. Buka versi terbaru.')
      const plan = buildPlan(data, command.input, command.id, old?.source ?? 'manual', old)
      if (old) data.plans[data.plans.indexOf(old)] = plan
      else data.plans.unshift(plan)
      break
    }
    case 'decision': {
      const plan = requireValue(data.plans.find((p) => p.id === command.id))
      if (plan.version !== command.version || plan.status !== 'draft')
        throw new Error('Versi berubah atau keputusan sudah tercatat. Buka versi terbaru.')
      if (command.decision === 'approve') {
        if (plan.revision !== data.revision)
          throw new Error('Data dapur atau anggaran berubah. Revisi dan periksa ulang rencana.')
        const checked = buildPlan(data, plan, plan.id, plan.source, undefined, plan.orderIds)
        if (checked.issues.length) throw new Error(checked.issues.join(' '))
        plan.status = 'approved'
        data.revision++
      } else plan.status = 'rejected'
      plan.decisions.push({
        version: plan.version,
        action:
          command.decision === 'approve' ? 'Disetujui pemilik contoh' : 'Ditolak pemilik contoh',
        time: timestamp(),
        total: plan.total,
      })
      break
    }
    case 'receipt': {
      const key = `${businessId}:${command.id}`
      const payload = JSON.stringify(command)
      if (receiptKeys.has(key)) {
        if (receiptKeys.get(key) !== payload)
          throw new Error(
            'Identitas transaksi sama dengan isi berbeda. Periksa laporan sebelumnya.',
          )
        return data
      }
      validTime(command.time)
      const plan = requireValue(data.plans.find((p) => p.id === command.planId))
      if (!['approved', 'partial'].includes(plan.status))
        throw new Error('Penerimaan hanya untuk rencana disetujui yang masih terbuka.')
      if (!unique(command.lines.map((l) => l.ingredientId)))
        throw new Error('Bahan penerimaan tidak boleh ganda.')
      const lines = command.lines
        .filter((l) => l.quantity > 0)
        .map((line) => {
          const planned = requireValue(plan.lines.find((l) => l.ingredientId === line.ingredientId))
          if (line.quantity > round(planned.quantity - planned.received))
            throw new Error(`${planned.name}: jumlah melebihi sisa kiriman.`)
          addMovement(
            data,
            line.ingredientId,
            line.quantity,
            'receipt',
            'Barang datang',
            command.id,
            command.time,
          )
          planned.received = round(planned.received + line.quantity)
          return { ...line, name: planned.name, unit: planned.unit, marketPrice: null }
        })
      if (!lines.length) throw new Error('Isi minimal satu jumlah yang benar-benar diterima.')
      data.receipts.unshift({
        id: command.id,
        planId: plan.id,
        supplier: plan.supplier,
        time: command.time,
        shipping: command.shipping,
        lines,
        total: lines.reduce((sum, l) => sum + Math.ceil(l.quantity * l.price), command.shipping),
      })
      plan.status = plan.lines.every((l) => l.quantity === l.received) ? 'completed' : 'partial'
      data.revision++
      // Catat kunci setelah validasi lengkap agar kegagalan tidak meninggalkan transaksi parsial.
      workspaceSchema.parse(data)
      receiptKeys.set(key, payload)
      break
    }
    case 'run':
      if (data.runs.some((r) => r.id === command.id)) return data
      command.orderIds.forEach((id) =>
        requireValue(data.orders.find((o) => o.id === id && o.status === 'active')),
      )
      data.runs.unshift({
        id: command.id,
        goal: command.goal,
        days: command.days,
        orderIds: [...new Set(command.orderIds)],
        status:
          command.scenario === 'failure'
            ? 'failed'
            : command.scenario === 'clarification'
              ? 'clarification'
              : 'running',
        step:
          command.scenario === 'failure'
            ? 'Layanan simulasi sedang terganggu. Tujuan tetap tersimpan.'
            : 'Memeriksa persediaan dan pesanan',
        time: timestamp(),
        planId: null,
        question:
          command.scenario === 'clarification'
            ? 'Pesanan tercatat mana yang ingin diperhitungkan? Memilihnya tidak menggandakan porsi.'
            : null,
      })
      break
    case 'continue-run': {
      const run = requireValue(data.runs.find((r) => r.id === command.id))
      if (run.status !== 'clarification') throw new Error('Proses tidak sedang menunggu jawaban.')
      command.orderIds.forEach((id) =>
        requireValue(data.orders.find((o) => o.id === id && o.status === 'active')),
      )
      run.orderIds = [...new Set(command.orderIds)]
      run.status = 'running'
      run.question = null
      run.step = 'Memeriksa jawaban dan kebutuhan'
      break
    }
    case 'finish-run': {
      const run = requireValue(data.runs.find((r) => r.id === command.id))
      if (run.status !== 'running') return data
      const needs = data.ingredients
        .map((i) => ({
          ingredientId: i.id,
          quantity: round(
            Math.max(
              0,
              i.daily * run.days +
                extraNeed(data, i.id, DEMO_DATE, run.days, run.orderIds) +
                i.reserve -
                i.stock -
                incoming(data, i.id, DEMO_DATE),
            ),
          ),
        }))
        .filter((l) => l.quantity > 0)
      if (!needs.length) {
        run.status = 'completed'
        run.step =
          'Tidak ada pembelian yang diperlukan berdasarkan data latihan. Periksa kembali sebelum produksi berikutnya.'
        break
      }
      const quotes = needs.map((l) =>
        data.quotes.find(
          (q) =>
            q.ingredientId === l.ingredientId &&
            q.shipping !== null &&
            q.arrival &&
            q.validUntil >= `${DEMO_DATE}T06:00`,
        ),
      )
      if (quotes.some((q) => !q) || new Set(quotes.map((q) => q?.supplier)).size !== 1) {
        run.status = 'failed'
        run.step =
          'Lengkapi penawaran yang berlaku dari satu pemasok, termasuk ongkir dan jadwal. Formulir manual tetap tersedia.'
        break
      }
      const selected = quotes.map((q) => requireValue(q))
      const plan = buildPlan(
        data,
        {
          start: DEMO_DATE,
          days: run.days,
          supplier: selected[0].supplier,
          arrival: selected.reduce((latest, q) => (q.arrival! > latest ? q.arrival! : latest), ''),
          shipping: Math.max(...selected.map((q) => q.shipping!)),
          lines: needs.map((l, index) => ({ ...l, price: selected[index].price })),
        },
        `plan-${run.id}`,
        'agent',
        undefined,
        run.orderIds,
      )
      run.status = 'completed'
      run.step =
        'Perhitungan contoh selesai. Saran berdasarkan stok dan penawaran, tanpa prediksi harga.'
      run.planId = plan.id
      data.plans.unshift(plan)
      break
    }
    case 'read-notifications':
      data.readNotifications = [...new Set([...data.readNotifications, ...command.ids])]
      break
    case 'alert-rule': {
      const item = requireValue(data.ingredients.find((i) => i.id === command.ingredientId))
      item.minimum = command.minimum
      item.alerts = command.enabled
      break
    }
  }
  database[businessId] = workspaceSchema.parse(data)
  return readWorkspace(businessId)
}
