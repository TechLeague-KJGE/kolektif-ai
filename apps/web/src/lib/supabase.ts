import { createClient } from '@supabase/supabase-js'
const { VITE_SUPABASE_URL: url, VITE_SUPABASE_PUBLISHABLE_KEY: key } = import.meta.env
// Tetap pertahankan pemeriksaan akses sementara dari starter tim.
export const auth =
  import.meta.env.MODE !== 'mock' && url && key
    ? createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } }).auth
    : null
