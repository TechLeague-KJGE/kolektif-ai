const base = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000').replace(/\/+$/, '')
export async function request(path, options={}) {
  const response = await fetch(base + '/v1/' + path, {...options, signal:AbortSignal.timeout(12000)})
  if (!response.ok) throw Error(response.status===422?'Periksa nilai dan satuan.':'Permintaan gagal ('+response.status+')')
  return response.json()
}
