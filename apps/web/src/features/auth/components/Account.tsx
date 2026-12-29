import { useState, type FormEvent } from 'react'
import { z } from 'zod'
import { request } from '@/lib/http'
import { auth } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

const businessList = z.array(z.object({ name: z.string() }))
export default function Account() {
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  if (!auth) return null
  const client = auth
  async function check(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const form = event.currentTarget
    const data = new FormData(form)
    const email = String(data.get('email') ?? '')
    const password = String(data.get('password') ?? '')
    form.reset()
    setBusy(true)
    setMessage('')
    try {
      const login = await client.signInWithPassword({ email, password })
      if (login.error) throw login.error
      const rows = businessList.parse(
        await request('businesses', {
          headers: { Authorization: 'Bearer ' + login.data.session.access_token },
        }),
      )
      setMessage(rows.map((row) => row.name).join(', ') || 'Belum ada usaha.')
    } catch {
      setMessage('Periksa akun, konfigurasi API dan migrasi.')
    } finally {
      try {
        await client.signOut({ scope: 'local' })
      } finally {
        setBusy(false)
      }
    }
  }
  return (
    <details className="mt-8">
      <summary>Uji akses usaha melalui Supabase</summary>
      <form onSubmit={check} className="grid gap-3 max-w-sm mt-3">
        <Input required aria-label="Email" placeholder="Email" name="email" type="email" />
        <Input
          required
          aria-label="Kata sandi"
          placeholder="Kata sandi"
          name="password"
          type="password"
        />
        <Button type="submit" isLoading={busy}>
          {busy ? 'Memeriksa…' : 'Cek usaha saya'}
        </Button>
        <output>{message}</output>
      </form>
    </details>
  )
}
