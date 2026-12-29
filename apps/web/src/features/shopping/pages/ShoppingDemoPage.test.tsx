import { afterEach, expect, it, vi } from 'vitest'
import { cleanup, render, screen, fireEvent, waitFor } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { QueryClientProvider, QueryClient } from '@tanstack/react-query'
import { ShoppingDemoPage } from './ShoppingDemoPage'
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})
it('menghitung dan memperbarui ongkir di mode mock tanpa menghubungi API', async () => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
      unobserve() {}
    },
  )
  const fetchSpy = vi.fn()
  vi.stubGlobal('fetch', fetchSpy)
  render(
    <QueryClientProvider client={new QueryClient()}>
      <ShoppingDemoPage />
    </QueryClientProvider>,
  )
  expect(screen.getByText('Mode FE · Data contoh')).toBeInTheDocument()
  await screen.findByText(/H1 Rp38.500/)
  const submit = screen.getByRole('button', { name: 'Hitung belanja' })
  fireEvent.click(submit)
  expect(await screen.findByText('Sisa anggaran Rp0')).toBeVisible()
  fireEvent.change(screen.getByLabelText('Total ongkir (Rp)'), { target: { value: '2501' } })
  await waitFor(() => expect(screen.queryByText('Sisa anggaran Rp0')).toBeNull())
  fireEvent.click(submit)
  expect(await screen.findByText('Melebihi anggaran Rp1')).toBeVisible()
  expect(fetchSpy).not.toHaveBeenCalled()
})
