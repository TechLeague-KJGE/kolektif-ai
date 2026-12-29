import { useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { WorkspaceView, Notice } from '@/components/shared/WorkspaceUi'
import { LinkButton } from '@/components/shared/LinkButton'
import { Button } from '@/components/ui/button'
import { useBusiness } from '@/features/businesses/BusinessContext'
import type { Workspace } from '@/features/businesses/schemas'
import { askTaki, type ChatMessage } from '../api/chatApi'
import { PageHeading } from '@/components/shared/PageHeading'
import { ArrowUp, ArrowUpRight, Package, ChartNoAxesCombined, Wallet } from 'lucide-react'
import taki from '@/assets/takita/mascot/taki-sapa.png'
import { ChatReplyCard } from '../components/ChatReplyCard'

const questionSchema = z.object({
  question: z
    .string()
    .trim()
    .min(1, 'Tulis pertanyaan dahulu.')
    .max(2000, 'Maksimal 2.000 karakter.'),
})
export function ChatPage() {
  return <WorkspaceView>{(data) => <ChatContent data={data} />}</WorkspaceView>
}
function ChatContent({ data }: { data: Workspace }) {
  const [params] = useSearchParams()
  const ingredientNames: Record<string, string> = {
    chicken: 'Ayam ras',
    chili: 'Cabai merah',
    rice: 'Beras',
  }
  const contextIngredient = ingredientNames[params.get('ingredient') ?? '']
  const lock = useRef(false)
  const { session } = useBusiness()
  const client = useQueryClient()
  const key = ['chat', session?.userId, data.profile.id]
  const history = useQuery<ChatMessage[]>({
    queryKey: key,
    queryFn: async () => [],
    initialData: [],
    staleTime: Infinity,
  })
  const [lastId, setLastId] = useState('')
  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<{ question: string }>({
    resolver: zodResolver(questionSchema),
    defaultValues: { question: '' },
  })
  const mutation = useMutation({
    mutationFn: (question: string) =>
      askTaki(
        data.profile.id,
        question,
        contextIngredient
          ? {
              ingredient: params.get('ingredient')!,
              market: params.get('market') ?? data.profile.market,
            }
          : undefined,
      ),
    retry: false,
  })
  async function submit({ question }: { question: string }) {
    if (lock.current) return
    lock.current = true
    try {
      const reply = await mutation.mutateAsync(question)
      const id = crypto.randomUUID()
      if (client.getQueryData(key))
        client.setQueryData<ChatMessage[]>(key, (previous) => [
          ...(previous ?? []),
          { id: crypto.randomUUID(), role: 'user', text: question, links: [] },
          { id, role: 'assistant', text: reply.text, links: reply.links, card: reply.card },
        ])
      setLastId(id)
      reset()
    } catch {
      /* Isian dipertahankan dan pesan error ditampilkan. */
    } finally {
      lock.current = false
    }
  }
  return (
    <>
      <PageHeading title="Tanya Taki" className="sr-only">
        Tanya Taki
      </PageHeading>
      {contextIngredient && (
        <div className="mb-5">
          <Notice>
            Konteks harga yang dibawa: {contextIngredient} ·{' '}
            {params.get('market') ?? data.profile.market}. Kartu harga memakai seri contoh sesuai
            pilihan ini.
          </Notice>
        </div>
      )}
      <div
        data-chat-active={history.data.length > 0}
        className="mx-auto flex min-h-[calc(100dvh-170px)] max-w-[844px] flex-col"
      >
        {!history.data.length && (
          <div className="pt-4 text-center">
            <img
              src={taki}
              alt=""
              width={220}
              height={220}
              className="mx-auto size-[200px] object-contain"
            />
            <h2 className="mt-4 text-[26px] sm:text-[34px]">Mau tanya apa hari ini?</h2>
            <p className="mt-2 text-sm text-muted-ink">
              Taki bisa bantu cek stok, pantau harga, dan hitung biaya belanja.
            </p>
            <div className="mb-8 mt-12 grid gap-4 md:grid-cols-3" data-tour="chat-suggestions">
              {[
                {
                  text: 'Bahan apa yang perlu dibeli untuk 3 hari?',
                  label: 'Stok dapur',
                  icon: Package,
                },
                {
                  text: 'Harga ayam hari ini naik atau turun?',
                  label: 'Harga bahan',
                  icon: ChartNoAxesCombined,
                },
                { text: 'Apakah anggaran belanja cukup?', label: 'Anggaran', icon: Wallet },
              ].map(({ text, label, icon: Icon }) => (
                <Button
                  key={text}
                  variant="secondary"
                  className="min-h-[150px] flex-col items-stretch justify-start gap-4 border-stroke p-5 text-left font-normal shadow-panel"
                  onClick={() => setValue('question', text, { shouldDirty: true })}
                >
                  <span className="flex items-center gap-2 text-sm font-bold text-action">
                    <Icon size={22} />
                    {label}
                    <ArrowUpRight size={16} className="ml-auto text-muted-ink" />
                  </span>
                  <span className="text-sm">{text}</span>
                </Button>
              ))}
            </div>
          </div>
        )}
        {!!history.data.length && (
          <>
            <div className="mb-5 flex flex-wrap justify-between gap-2">
              <Button
                variant="ghost"
                onClick={() => {
                  client.setQueryData(key, [])
                  setLastId('')
                  reset()
                }}
              >
                Obrolan baru
              </Button>
              {lastId && (
                <a href={`#message-${lastId}`} className="py-3 text-sm font-bold text-link">
                  Lompat ke balasan terbaru ↓
                </a>
              )}
            </div>
            <ol className="space-y-5">
              {history.data.map((message) => (
                <li
                  key={message.id}
                  id={`message-${message.id}`}
                  className={
                    message.role === 'user'
                      ? 'ml-auto max-w-[85%] rounded-panel bg-action p-5 text-white'
                      : 'takita-panel mr-auto max-w-[92%]'
                  }
                >
                  <p className="mb-2 flex items-center gap-2 text-xs font-bold">
                    {message.role === 'assistant' && (
                      <img src={taki} alt="" className="size-10 object-contain" />
                    )}
                    {message.role === 'user' ? 'Kamu' : 'Taki · balasan simulasi'}
                  </p>
                  <p className="whitespace-pre-wrap break-words">{message.text}</p>
                  {message.card && <ChatReplyCard card={message.card} />}
                  {!!message.links.length && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {message.links.map((link) => (
                        <LinkButton
                          key={link.to}
                          to={link.to}
                          variant="secondary"
                          className="text-sm"
                        >
                          {link.label}
                        </LinkButton>
                      ))}
                    </div>
                  )}
                </li>
              ))}
            </ol>
          </>
        )}
        <form className="chat-composer" noValidate onSubmit={handleSubmit(submit)}>
          <label htmlFor="taki-question" className="sr-only">
            {history.data.length ? 'Tanya lagi ke Taki' : 'Tulis pertanyaanmu'}
          </label>
          <textarea
            id="taki-question"
            rows={1}
            placeholder="Tulis pertanyaanmu di sini…"
            {...register('question')}
            disabled={isSubmitting}
            aria-invalid={Boolean(errors.question)}
            aria-describedby="taki-question-error"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault()
                void handleSubmit(submit)()
              }
            }}
          />
          <p id="taki-question-error" className="text-sm text-danger empty:hidden">
            {errors.question?.message}
          </p>
          <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-muted-ink">{data.profile.name} · Data simulasi</p>
            <Button
              type="submit"
              isLoading={isSubmitting}
              aria-label="Kirim pertanyaan"
              className="absolute right-4 top-1/2 size-12 -translate-y-1/2 p-0"
            >
              <ArrowUp size={24} />
            </Button>
          </div>
          {mutation.isError && <Notice danger>{mutation.error.message}</Notice>}
          {isSubmitting && (
            <p role="status" className="mt-3 text-sm">
              Menyiapkan balasan contoh…
            </p>
          )}
        </form>
        <p className="mt-3 text-center text-xs text-muted-ink">
          Cek kembali stok dan harga sebelum belanja.
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-4 text-xs">
          <LinkButton to="/ai-agent/recommendations" variant="ghost" className="text-xs">
            Buat rekomendasi belanja
          </LinkButton>
          <LinkButton to="/ai-agent/activity" variant="ghost" className="text-xs">
            Aktivitas Taki
          </LinkButton>
        </div>
      </div>
    </>
  )
}
