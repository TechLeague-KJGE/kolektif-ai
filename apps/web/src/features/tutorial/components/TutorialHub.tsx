import { useState } from 'react'
import { ArrowRight, BookOpen, MousePointer2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { guides, type TutorialGuide } from '../guides'
import { TutorialDialog } from './TutorialDialog'
import taki from '@/assets/takita/mascot/taki-sapa.png'

export function TutorialHub({
  current,
  ready,
  onStart,
  onClose,
}: {
  current?: TutorialGuide
  ready: boolean
  onStart: (guide: TutorialGuide, step: number) => void
  onClose: () => void
}) {
  const [selected, setSelected] = useState(current ?? guides[0])
  const topics =
    current && !guides.some((guide) => guide.path === current.path) ? [...guides, current] : guides
  const groups = [...new Set(topics.map((guide) => guide.group))]
  const unavailable = selected.path === current?.path && !ready
  return (
    <TutorialDialog title="Panduan Takita" onClose={onClose}>
      <div className="tutorial-hub">
        <label className="border-b border-stroke bg-canvas px-4 py-3 text-sm font-bold md:hidden">
          Pilih fitur
          <select
            className="takita-select mt-1"
            value={selected.path}
            onChange={(event) => {
              const topic = topics.find((guide) => guide.path === event.target.value)
              if (topic) setSelected(topic)
            }}
          >
            {groups.map((group) => (
              <optgroup key={group} label={group}>
                {topics
                  .filter((guide) => guide.group === group)
                  .map((guide) => (
                    <option key={guide.path} value={guide.path}>
                      {guide.title}
                    </option>
                  ))}
              </optgroup>
            ))}
          </select>
        </label>
        <nav aria-label="Topik panduan" className="tutorial-topics hidden md:block">
          <p className="mb-4 text-xs text-muted-ink">Pilih yang ingin kamu pelajari.</p>
          {groups.map((group) => (
            <div key={group} className="mb-4">
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-muted-ink">
                {group}
              </p>
              {topics
                .filter((guide) => guide.group === group)
                .map((guide) => (
                  <button
                    key={guide.path}
                    type="button"
                    aria-pressed={selected.path === guide.path}
                    onClick={() => setSelected(guide)}
                    className={cn(
                      'mb-1 flex min-h-11 w-full items-center gap-2 rounded-control px-3 py-2 text-left text-sm',
                      selected.path === guide.path
                        ? 'bg-action font-bold text-white'
                        : 'hover:bg-blue-soft',
                    )}
                  >
                    {guide.title}
                    {guide.path === current?.path && (
                      <span className="ml-auto text-[10px]">Di sini</span>
                    )}
                  </button>
                ))}
            </div>
          ))}
        </nav>
        <section
          key={selected.path}
          className="tutorial-hub-content"
          aria-label={`Panduan ${selected.title}`}
        >
          <div className="mb-6 flex items-center gap-4 rounded-panel bg-blue-soft p-4">
            <img src={taki} alt="" className="size-20 shrink-0 object-contain" />
            <div>
              <p className="mb-1 text-xs font-bold text-action">BELAJAR BARENG TAKI</p>
              <h3 className="text-xl">{selected.title}</h3>
              <p className="mt-2 text-sm text-muted-ink">{selected.description}</p>
            </div>
          </div>
          <div className="mb-4 flex items-center gap-2 text-sm font-bold">
            <BookOpen size={18} />
            {selected.steps.length} langkah singkat
          </div>
          <ol className="space-y-3">
            {selected.steps.map((step, index) => (
              <li key={step.target} className="rounded-control border border-stroke p-4">
                <div className="flex items-start gap-3">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-blue-soft text-sm font-bold text-action">
                    {index + 1}
                  </span>
                  <div>
                    <h4 className="font-bold">{step.title}</h4>
                    <p className="mt-2 text-sm text-muted-ink">{step.description}</p>
                    <Button
                      variant="ghost"
                      className="mt-2 px-0 text-sm"
                      disabled={unavailable}
                      onClick={() => onStart(selected, index)}
                    >
                      <MousePointer2 size={16} />
                      Tunjukkan bagian ini
                    </Button>
                  </div>
                </div>
              </li>
            ))}
          </ol>
          {unavailable && (
            <p role="status" className="mt-4 text-sm text-muted-ink">
              Sorotan tersedia setelah halaman berhasil dimuat. Kamu tetap bisa membaca panduannya
              di sini.
            </p>
          )}
          <Button
            className="mt-5 w-full sm:w-auto"
            disabled={unavailable}
            onClick={() => onStart(selected, 0)}
          >
            {selected.path === current?.path ? 'Mulai panduan halaman ini' : 'Buka halaman & mulai'}
            <ArrowRight size={18} />
          </Button>
          <p className="mt-3 text-xs text-muted-ink">
            Pilih satu langkah untuk langsung menuju bagian yang kamu butuhkan. Tutup panduan untuk
            mencoba fiturnya.
          </p>
        </section>
      </div>
    </TutorialDialog>
  )
}
