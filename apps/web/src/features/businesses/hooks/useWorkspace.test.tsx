import { afterEach, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BusinessProvider, useBusiness } from '../BusinessContext'
import { useWorkspace } from './useWorkspace'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})
function Harness() {
  const { session, enter, switchBusiness, leave } = useBusiness()
  const query = useWorkspace()
  return (
    <>
      <button onClick={() => enter('owner')}>Mulai</button>
      <button onClick={() => switchBusiness('kenanga')}>Ganti</button>
      <button onClick={leave}>Keluar</button>
      <p>
        {session
          ? query.data
            ? `${query.data.profile.name}: ${query.data.ingredients[0].stock}`
            : 'Memuat usaha baru'
          : 'Tidak ada sesi'}
      </p>
    </>
  )
}
it('tidak meminta data sebelum sesi, mengosongkan usaha lama saat pindah, dan membersihkan cache saat keluar', async () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const fetchSpy = vi.fn()
  vi.stubGlobal('fetch', fetchSpy)
  render(
    <QueryClientProvider client={client}>
      <BusinessProvider>
        <Harness />
      </BusinessProvider>
    </QueryClientProvider>,
  )
  expect(screen.getByText('Tidak ada sesi')).toBeVisible()
  fireEvent.click(screen.getByText('Mulai'))
  expect(await screen.findByText('Warung Melati: 2')).toBeVisible()
  fireEvent.click(screen.getByText('Ganti'))
  expect(screen.queryByText('Warung Melati: 2')).not.toBeInTheDocument()
  expect(screen.getByText('Memuat usaha baru')).toBeVisible()
  expect(await screen.findByText('Dapur Kenanga: 7')).toBeVisible()
  fireEvent.click(screen.getByText('Keluar'))
  expect(screen.queryByText('Dapur Kenanga: 7')).not.toBeInTheDocument()
  await waitFor(() =>
    expect(
      client
        .getQueryCache()
        .getAll()
        .filter((q) => q.state.data),
    ).toHaveLength(0),
  )
  expect(fetchSpy).not.toHaveBeenCalled()
})

it('mengabaikan permintaan usaha lama yang masih memuat ketika usaha diganti', async () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(
    <QueryClientProvider client={client}>
      <BusinessProvider>
        <Harness />
      </BusinessProvider>
    </QueryClientProvider>,
  )
  fireEvent.click(screen.getByText('Mulai'))
  expect(screen.getByText('Memuat usaha baru')).toBeVisible()
  fireEvent.click(screen.getByText('Ganti'))
  expect(await screen.findByText('Dapur Kenanga: 7')).toBeVisible()
  expect(screen.queryByText('Warung Melati: 2')).not.toBeInTheDocument()
  expect(client.getQueryData(['workspace', 'demo-owner', 'melati'])).toBeUndefined()
  client.clear()
})
