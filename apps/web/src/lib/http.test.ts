import { afterEach, it, expect, vi } from 'vitest'
import { request } from './http'
afterEach(() => vi.unstubAllGlobals())
it('memakai jalur API lama dan tidak mengganti respons gagal dengan data contoh', async () => {
  const api = vi.fn().mockResolvedValue(new Response(null, { status: 503 }))
  vi.stubGlobal('fetch', api)
  await expect(request('demo/prices')).rejects.toThrow('503')
  expect(api.mock.calls[0][0]).toMatch(/\/v1\/demo\/prices$/)
})
