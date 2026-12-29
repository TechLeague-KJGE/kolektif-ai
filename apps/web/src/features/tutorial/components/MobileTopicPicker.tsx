import { useEffect, useId, useRef, useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { TutorialGuide } from '../guides'

export function MobileTopicPicker({
  topics,
  selected,
  onSelect,
}: {
  topics: TutorialGuide[]
  selected: TutorialGuide
  onSelect: (guide: TutorialGuide) => void
}) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const id = useId()
  const groups = [...new Set(topics.map((guide) => guide.group))]

  useEffect(() => {
    if (!open) return
    function handleOutside(event: PointerEvent) {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', handleOutside)
    return () => document.removeEventListener('pointerdown', handleOutside)
  }, [open])

  function close() {
    setOpen(false)
    triggerRef.current?.focus({ preventScroll: true })
  }

  return (
    <div
      ref={rootRef}
      className="relative border-b border-stroke bg-canvas px-3 py-2 md:hidden"
      onKeyDown={(event) => {
        if (event.key === 'Escape' && open) {
          event.preventDefault()
          event.stopPropagation()
          close()
        }
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
      }}
    >
      <p id={`${id}-label`} className="mb-1 text-xs font-bold text-muted-ink">
        Pilih fitur
      </p>
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        aria-labelledby={`${id}-label ${id}-value`}
        onClick={() => setOpen(!open)}
        className="flex min-h-11 w-full items-center justify-between gap-2 rounded-control border border-control bg-surface px-3 py-2 text-left text-sm font-bold"
      >
        <span id={`${id}-value`}>{selected.title}</span>
        <ChevronDown
          size={18}
          aria-hidden="true"
          className={cn('shrink-0', open && 'rotate-180')}
        />
      </button>
      {open && (
        <div
          id={id}
          role="region"
          aria-label="Pilihan fitur panduan"
          className="tutorial-topic-options"
        >
          {groups.map((group) => (
            <div key={group}>
              <p className="px-3 pb-1 pt-3 text-xs font-bold text-muted-ink">{group}</p>
              {topics
                .filter((guide) => guide.group === group)
                .map((guide) => (
                  <button
                    key={guide.path}
                    type="button"
                    aria-pressed={selected.path === guide.path}
                    onClick={() => {
                      onSelect(guide)
                      close()
                    }}
                    className={cn(
                      'flex min-h-11 w-full items-center justify-between gap-2 rounded-control px-3 py-2 text-left text-sm',
                      selected.path === guide.path
                        ? 'bg-blue-soft font-bold text-action-hover'
                        : 'hover:bg-canvas',
                    )}
                  >
                    {guide.title}
                    {selected.path === guide.path && (
                      <Check size={16} aria-hidden="true" className="shrink-0" />
                    )}
                  </button>
                ))}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
