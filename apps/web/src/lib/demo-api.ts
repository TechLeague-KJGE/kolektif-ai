export const isMockMode = import.meta.env.MODE === 'mock'

export async function demoService(signal?: AbortSignal) {
  if (!isMockMode)
    throw new Error(
      'Fitur ini belum terhubung ke API BE. Gunakan npm run dev:mock untuk mencoba data simulasi.',
    )
  signal?.throwIfAborted()
  await new Promise<void>((resolve, reject) => {
    const abort = () => {
      clearTimeout(timer)
      reject(new DOMException('Permintaan dibatalkan', 'AbortError'))
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', abort)
      resolve()
    }, 180)
    signal?.addEventListener('abort', abort, { once: true })
  })
  signal?.throwIfAborted()
  return import('@/mocks/workspace-service.mock')
}
