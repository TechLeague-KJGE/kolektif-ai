const base = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000').replace(/\/+$/, '')
export async function request(path: string, options: RequestInit = {}): Promise<unknown> {
  const timeout = AbortSignal.timeout(12000)
  const response = await fetch(base + '/v1/' + path, {
    ...options,
    signal: options.signal ? AbortSignal.any([options.signal, timeout]) : timeout,
  })
  if (!response.ok)
    throw new Error(
      response.status === 422
        ? 'Periksa nilai dan satuan.'
        : 'Permintaan gagal (' + response.status + ')',
    )
  return response.json()
}
