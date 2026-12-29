import { afterEach, expect, it, vi } from 'vitest'
import { beginTutorialSession } from './tutorial-session'

afterEach(() => vi.restoreAllMocks())

it('hanya mengaktifkan otomatis pada sesi pertama, terpisah per pengguna', () => {
  const user = crypto.randomUUID()
  const first = beginTutorialSession(user)
  expect(first.automatic).toBe(true)
  first.visited.add('/dashboard')
  expect(beginTutorialSession(user).automatic).toBe(false)
  expect(beginTutorialSession(crypto.randomUUID()).automatic).toBe(true)
})

it('mengingat kunjungan yang tersimpan dari pemuatan aplikasi sebelumnya', () => {
  const user = crypto.randomUUID()
  localStorage.setItem(`takita:tutorial:seen:${user}`, '1')
  expect(beginTutorialSession(user).automatic).toBe(false)
})

it('tetap menyediakan mode manual ketika penyimpanan browser ditolak', () => {
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new DOMException('Blocked')
  })
  expect(beginTutorialSession(crypto.randomUUID()).automatic).toBe(false)
})
