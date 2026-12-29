import { StrictMode } from 'react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { Link, MemoryRouter, useLocation } from 'react-router-dom'
import { Tutorial } from './Tutorial'
import type { TutorialSession } from '../tutorial-session'

beforeEach(() => {
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', {
    configurable: true,
    value: function (this: HTMLDialogElement) {
      this.open = true
    },
  })
  Object.defineProperty(HTMLDialogElement.prototype, 'close', {
    configurable: true,
    value: function (this: HTMLDialogElement) {
      this.open = false
    },
  })
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  )
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
    x: 20,
    y: 20,
    left: 20,
    top: 20,
    right: 320,
    bottom: 120,
    width: 300,
    height: 100,
    toJSON() {},
  })
  HTMLElement.prototype.scrollIntoView = vi.fn()
  vi.spyOn(window, 'scrollBy').mockImplementation(() => {})
})
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

function Harness({
  session,
  ready = true,
  missing = false,
}: {
  session: TutorialSession
  ready?: boolean
  missing?: boolean
}) {
  const { pathname } = useLocation()
  return (
    <>
      <Tutorial key={pathname} session={session} ready={ready} />
      <Link to="/dashboard">Ke beranda</Link>
      <Link to="/kitchen">Ke stok</Link>
      <main id="main-content">
        <h1>{pathname}</h1>
        {!missing &&
          (pathname === '/dashboard' ? (
            <>
              <div data-tour="dashboard-welcome">Sapaan</div>
              <div data-tour="dashboard-metrics">Statistik</div>
            </>
          ) : (
            <button data-tour="stock-add">Tambah bahan</button>
          ))}
      </main>
    </>
  )
}
function setup(session: TutorialSession, options: { ready?: boolean; missing?: boolean } = {}) {
  return render(
    <StrictMode>
      <MemoryRouter initialEntries={['/dashboard']}>
        <Harness session={session} {...options} />
      </MemoryRouter>
    </StrictMode>,
  )
}

it('otomatis hanya menunjukkan bagian halaman aktif, sekali per halaman pada sesi pertama', async () => {
  const session = { automatic: true, visited: new Set<string>() }
  setup(session)
  const dialog = await screen.findByRole('dialog', { name: 'Panduan Beranda' })
  expect(within(dialog).getByText('LANGKAH 1 DARI 2')).toBeVisible()
  expect(within(dialog).queryByText('Mulai dari bahan dapurmu')).not.toBeInTheDocument()
  fireEvent.click(within(dialog).getByRole('button', { name: 'Lanjut' }))
  expect(within(dialog).getByRole('heading', { name: 'Baca ringkasan usaha' })).toHaveFocus()
  fireEvent.click(within(dialog).getByRole('button', { name: 'Selesai' }))
  fireEvent.click(screen.getByText('Ke stok'))
  expect(await screen.findByRole('dialog', { name: 'Panduan Stok dapur' })).toBeVisible()
  fireEvent.click(screen.getByRole('button', { name: 'Tutup panduan' }))
  fireEvent.click(screen.getByText('Ke beranda'))
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  expect(session.visited).toEqual(new Set(['/dashboard', '/kitchen']))
})

it('pengguna lama membuka pustaka dan memilih langsung langkah fitur lain tanpa menjalankan aksi', async () => {
  setup({ automatic: false, visited: new Set() })
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  const trigger = screen.getByRole('button', { name: 'Panduan' })
  trigger.focus()
  fireEvent.click(trigger)
  fireEvent.click(screen.getByRole('button', { name: 'Stok dapur' }))
  fireEvent.click(screen.getAllByRole('button', { name: 'Tunjukkan bagian ini' })[0])
  expect(await screen.findByRole('dialog', { name: 'Panduan Stok dapur' })).toBeVisible()
  expect(screen.getByRole('heading', { name: '/kitchen' })).toBeInTheDocument()
  const dialog = screen.getByRole('dialog')
  fireEvent(dialog, new Event('cancel', { cancelable: true }))
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Panduan' })).toHaveFocus()
})

it('halaman gagal atau masih memuat tidak memicu otomatis dan panduan tetap dapat dibaca', () => {
  setup({ automatic: true, visited: new Set() }, { ready: false })
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Panduan' }))
  expect(screen.getByRole('button', { name: 'Mulai panduan halaman ini' })).toBeDisabled()
  expect(screen.getByText(/Sorotan tersedia setelah halaman berhasil dimuat/)).toBeVisible()
})

it('target yang hilang dijelaskan dan panduan bisa ditutup tanpa membuat data', async () => {
  setup({ automatic: false, visited: new Set() }, { missing: true })
  fireEvent.click(screen.getByRole('button', { name: 'Panduan' }))
  fireEvent.click(screen.getByRole('button', { name: 'Mulai panduan halaman ini' }))
  expect(await screen.findByText(/Bagian ini belum terlihat/)).toBeVisible()
  fireEvent.click(screen.getByRole('button', { name: 'Tutup panduan' }))
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
})

it('pemilih fitur ringkas bisa ditutup dengan Escape dan memilih topik tanpa berpindah halaman', () => {
  setup({ automatic: false, visited: new Set() })
  fireEvent.click(screen.getByRole('button', { name: 'Panduan' }))
  const picker = screen.getByRole('button', { name: 'Pilih fitur Beranda' })
  fireEvent.click(picker)
  expect(picker).toHaveAttribute('aria-expanded', 'true')
  const options = screen.getByRole('region', { name: 'Pilihan fitur panduan' })
  fireEvent.keyDown(within(options).getByRole('button', { name: 'Stok dapur' }), { key: 'Escape' })
  expect(screen.queryByRole('region', { name: 'Pilihan fitur panduan' })).not.toBeInTheDocument()
  expect(screen.getByRole('dialog', { name: 'Panduan Takita' })).toBeVisible()
  expect(picker).toHaveFocus()

  fireEvent.click(picker)
  fireEvent.click(
    within(screen.getByRole('region', { name: 'Pilihan fitur panduan' })).getByRole('button', {
      name: 'Pilihan usaha',
    }),
  )
  expect(screen.getByRole('button', { name: 'Pilih fitur Pilihan usaha' })).toHaveFocus()
  expect(screen.getByRole('region', { name: 'Panduan Pilihan usaha' })).toBeVisible()
  expect(screen.getByRole('heading', { name: '/dashboard' })).toBeInTheDocument()
  expect(screen.queryByRole('region', { name: 'Pilihan fitur panduan' })).not.toBeInTheDocument()

  fireEvent.click(picker)
  fireEvent.pointerDown(screen.getByRole('heading', { name: 'Panduan Takita' }))
  expect(picker).toHaveAttribute('aria-expanded', 'false')
})
