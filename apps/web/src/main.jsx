import {useState,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {AreaChart,Area,ResponsiveContainer,Tooltip,XAxis,YAxis} from 'recharts'
import {Sprout,ArrowRight} from 'lucide-react'
import {Button} from '@/components/ui/button'
import Account from './Account'
import {request} from './api'
import './style.css'

const fields=[
  ['stock','Stok layak (kg)',7],['daily','Pemakaian per hari (kg)',3.5],
  ['days','Periode (hari)',3],['reserve','Stok pengaman (kg)',3.5],
  ['portions','Porsi tambahan',50],['grams','Gram per porsi',70],
  ['incoming','Kiriman pasti (kg)',0],['price','Harga per kg (Rp)',39000],
  ['other','Bahan lain (Rp)',288000],['shipping','Total ongkir (Rp)',2500],
  ['budget','Anggaran (Rp)',700000]
]
const money=n=>'Rp'+n.toLocaleString('id-ID')
function App(){
  const [prices,setPrices]=useState([])
  const [result,setResult]=useState(null)
  const [error,setError]=useState('')
  const [busy,setBusy]=useState(false)
  useEffect(()=>{
    request('demo/prices').then(d=>setPrices(d.prices.map((harga,i)=>({hari:'H'+(i+1),harga}))))
      .catch(()=>setPrices(null))
  },[])
  async function calculate(e){
    e.preventDefault()
    setBusy(true); setError('')
    const values=Object.fromEntries(new FormData(e.currentTarget))
    try {
      setResult(await request('demo/estimate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(values)}))
    } catch(err){setError(err.message+' Periksa koneksi API.')}
    finally {setBusy(false)}
  }
  return <main className="max-w-6xl mx-auto px-5 py-8">
    <header className="flex items-center gap-2 font-bold text-xl"><Sprout/>Kolektif AI
      <span className="ml-auto bg-lime-200 text-xs rounded-full px-3 py-2">Demo · Data sintetis</span></header>
    <h1 className="text-4xl font-semibold tracking-tight mt-10 mb-2">Rencana belanja ayam</h1>
    <p className="mb-7 text-stone-600">Hitung kebutuhan untuk 1–7 hari. Simulasi ini tidak mengubah stok.</p>
    <div className="grid md:grid-cols-2 gap-5 items-start">
      <section><h2>Kondisi dapur</h2>
        <form onSubmit={calculate} onChange={()=>setResult(null)}>
          <fieldset disabled={busy} className="grid sm:grid-cols-2 gap-4">
            {fields.map(([id,label,value])=><label className="text-sm" key={id}>{label}
              <input type="number" required name={id} defaultValue={value}
                min={['days','price'].includes(id)?1:0} max={id==='days'?7:undefined}
                step={label.includes('(kg)')?0.001:1}/></label>)}
            <Button className="self-end flex items-center justify-between">{busy?'Menghitung…':'Hitung belanja'}<ArrowRight size={18}/></Button>
          </fieldset>
          <p role="alert" className="text-red-700">{error}</p>
        </form>
      </section>
      <div className="grid gap-5 min-w-0">
        <section aria-live="polite" className="bg-emerald-950! text-white">
          <h2>Ringkasan belanja</h2>
          {result ? <>
            <p className="text-lime-200 text-4xl mb-5">{result.kg.toLocaleString('id-ID')} kg</p>
            <p>Biaya ayam · {money(result.cost)}</p>
            <p>Total termasuk bahan lain dan ongkir · {money(result.total)}</p>
            <p className="mt-4 font-bold">{result.within_budget?'Sisa anggaran':'Melebihi anggaran'} {money(Math.abs(result.balance))}</p>
          </> : <p>Tekan “Hitung belanja” untuk melihat jumlah pembelian dan sisa anggaran.</p>}
        </section>
        <section className="min-w-0"><h2>Riwayat harga · Rp/kg</h2>
          {!prices ? 'API belum terhubung. Jalankan backend lalu muat ulang.' :
            <ResponsiveContainer width="100%" height={190}>
              <AreaChart data={prices}><XAxis dataKey="hari"/><YAxis domain={['dataMin - 500','dataMax + 500']}/>
                <Tooltip formatter={money}/><Area type="linear" dataKey="harga" stroke="#047857" strokeWidth={3} fill="#d9f99d"/>
              </AreaChart>
            </ResponsiveContainer>}
          <p className="text-sm text-stone-600">Contoh tujuh hari untuk menguji grafik.</p>
        </section>
      </div>
    </div><Account/>
  </main>
}
createRoot(document.getElementById('root')).render(<App/>)
