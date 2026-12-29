import { createRoot } from 'react-dom/client'
import '@/styles/globals.css'
import { App } from '@/app/App'
const root = document.getElementById('root')
if (!root) throw new Error('Elemen root tidak ditemukan.')
createRoot(root).render(<App />)
