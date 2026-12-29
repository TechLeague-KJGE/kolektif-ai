import { afterEach, expect, it, vi } from 'vitest'
afterEach(() => {
  vi.unstubAllEnvs()
  vi.resetModules()
})
it('mode API tidak memuat data contoh sebagai pengganti backend', async () => {
  vi.stubEnv('MODE', 'development')
  vi.resetModules()
  const { demoService } = await import('./demo-api')
  await expect(demoService()).rejects.toThrow('belum terhubung ke API BE')
})
