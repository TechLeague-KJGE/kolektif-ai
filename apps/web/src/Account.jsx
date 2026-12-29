import {createClient} from '@supabase/supabase-js'
import {useState} from 'react'
import {request} from './api'
import {Button} from '@/components/ui/button'

const {VITE_SUPABASE_URL:url,VITE_SUPABASE_PUBLISHABLE_KEY:key} = import.meta.env
const auth = url && key && createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}}).auth
export default function Account(){
  const [message,set] = useState('')
  if(!auth) return null
  async function check(e){
    e.preventDefault()
    const form=e.currentTarget
    const credentials=Object.fromEntries(new FormData(form))
    form.reset()
    try {
      const {data,error}=await auth.signInWithPassword(credentials)
      if(error) {
        set('Login Supabase gagal. Periksa email, kata sandi, dan koneksi.')
        return
      }
      const rows=await request('businesses',{headers:{Authorization:'Bearer '+data.session.access_token}})
      set(rows.map(row=>row.name).join(', ') || 'Belum ada usaha.')
    } catch {set('Gagal memeriksa akses usaha. Periksa koneksi API, DATABASE_URL, dan migrasi.')}
    finally {await auth.signOut({scope:'local'})}
  }
  return <details className="mt-8"><summary>Uji akses usaha melalui Supabase</summary>
    <form onSubmit={check} className="grid gap-3 max-w-sm mt-3">
      <input required aria-label="Email" placeholder="Email" name="email" type="email"/>
      <input required aria-label="Kata sandi" placeholder="Kata sandi" name="password" type="password"/>
      <Button>Cek usaha saya</Button><output>{message}</output>
    </form></details>
}
