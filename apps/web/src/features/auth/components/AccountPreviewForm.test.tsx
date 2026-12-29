import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { LoginPage } from '../pages/LoginPage'
import { RegisterPage } from '../pages/RegisterPage'

beforeEach(() => vi.stubGlobal('scrollTo', vi.fn()))
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

function renderAccount(path = '/register') {
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<p>Simulasi belanja</p>} />
      </Routes>
    </MemoryRouter>,
  )
}

function fillRegistration(confirmation = 'contoh-sandi') {
  fireEvent.change(screen.getByLabelText('Nama pemilik'), { target: { value: 'Pemilik Contoh' } })
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'pemilik@example.test' } })
  fireEvent.change(screen.getByLabelText('Kata sandi'), { target: { value: 'contoh-sandi' } })
  fireEvent.change(screen.getByLabelText('Konfirmasi kata sandi'), {
    target: { value: confirmation },
  })
}

it('menahan sandi yang berbeda, menghubungkan pesan error, dan memfokuskan konfirmasi', async () => {
  const fetchSpy = vi.fn()
  vi.stubGlobal('fetch', fetchSpy)
  renderAccount()
  fillRegistration('berbeda')
  fireEvent.click(screen.getByRole('button', { name: 'Tampilkan kata sandi' }))
  expect(screen.getByLabelText('Kata sandi')).toHaveAttribute('type', 'text')
  expect(screen.getByLabelText('Kata sandi')).toHaveValue('contoh-sandi')
  fireEvent.click(screen.getByRole('button', { name: 'Coba daftar' }))
  expect(await screen.findByText('Kata sandi belum sama. Periksa kembali.')).toBeVisible()
  const confirmation = screen.getByLabelText('Konfirmasi kata sandi')
  expect(confirmation).toHaveAttribute('aria-describedby', 'account-confirm-password-error')
  await waitFor(() => expect(confirmation).toHaveFocus())
  expect(fetchSpy).not.toHaveBeenCalled()
  expect(screen.queryByText('Isian simulasi sudah valid')).not.toBeInTheDocument()
})

it('memvalidasi simulasi tanpa jaringan atau penyimpanan kredensial dan mengosongkan sandi', async () => {
  const fetchSpy = vi.fn()
  const storageSpy = vi.spyOn(Storage.prototype, 'setItem')
  vi.stubGlobal('fetch', fetchSpy)
  renderAccount()
  fillRegistration()
  fireEvent.click(screen.getByRole('button', { name: 'Coba daftar' }))
  expect(await screen.findByRole('heading', { name: 'Isian simulasi sudah valid' })).toHaveFocus()
  expect(screen.getByRole('status')).toHaveTextContent('Belum ada akun yang dibuat.')
  expect(fetchSpy).not.toHaveBeenCalled()
  expect(storageSpy).not.toHaveBeenCalled()
  expect(screen.getByRole('link', { name: 'Buka simulasi belanja' })).toHaveAttribute('href', '/')
  fireEvent.click(screen.getByRole('button', { name: 'Ubah isian' }))
  expect(screen.getByLabelText('Kata sandi')).toHaveValue('')
  expect(screen.getByLabelText('Konfirmasi kata sandi')).toHaveValue('')
  expect(screen.getByLabelText('Nama pemilik')).toHaveValue('Pemilik Contoh')
})

it('menolak email salah dan membersihkan isian saat berpindah dari Masuk ke Daftar', async () => {
  renderAccount('/login')
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'bukan-email' } })
  fireEvent.change(screen.getByLabelText('Kata sandi'), { target: { value: 'contoh-sandi' } })
  fireEvent.click(screen.getByRole('button', { name: 'Coba masuk' }))
  expect(await screen.findByText('Masukkan alamat email yang valid.')).toBeVisible()
  await waitFor(() => expect(screen.getByLabelText('Email')).toHaveFocus())
  fireEvent.click(screen.getByRole('link', { name: 'Daftar sekarang' }))
  expect(screen.getByRole('heading', { name: 'Buat akun Takita' })).toHaveFocus()
  expect(document.title).toBe('Daftar · Takita')
  expect(screen.getByLabelText('Email')).toHaveValue('')
  expect(screen.getByLabelText('Kata sandi')).toHaveValue('')
})
