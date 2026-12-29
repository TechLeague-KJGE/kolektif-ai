import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, BookOpen, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { TutorialGuide } from '../guides'
import { TutorialDialog } from './TutorialDialog'

export function findTutorialTarget(selector: string) {
  return [...document.querySelectorAll<HTMLElement>(`#main-content ${selector}`)].find(
    (element) => {
      const rect = element.getBoundingClientRect()
      const style = getComputedStyle(element)
      return (
        rect.width > 2 &&
        rect.height > 2 &&
        style.visibility !== 'hidden' &&
        style.display !== 'none'
      )
    },
  )
}

type Position = { left: number; top: number; width: number; height: number }

export function TutorialSpotlight({
  guide,
  indices,
  initialStep,
  onClose,
  onLibrary,
}: {
  guide: TutorialGuide
  indices: number[]
  initialStep: number
  onClose: () => void
  onLibrary: () => void
}) {
  const [index, setIndex] = useState(initialStep)
  const [position, setPosition] = useState<{
    target: Position | null
    card: { left: number; top: number }
  }>()
  const cardRef = useRef<HTMLDivElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const step = guide.steps[indices[index]]

  useEffect(() => {
    let frame = 0
    let lastTarget: HTMLElement | undefined
    const update = () => {
      const target = findTutorialTarget(step.target)
      const card = cardRef.current
      if (!card) return
      const width = window.innerWidth
      const height = window.innerHeight
      const cardWidth = card.offsetWidth
      const cardHeight = card.offsetHeight
      const mobile = width < 768
      if (target && target !== lastTarget) {
        lastTarget = target
        target.scrollIntoView({ block: 'center', behavior: 'instant' })
        // Sisakan tempat untuk kartu di bawah pada layar kecil.
        if (mobile)
          window.scrollBy({ top: target.getBoundingClientRect().top - 24, behavior: 'instant' })
      }
      const rect = target?.getBoundingClientRect()
      let left = Math.max(12, (width - cardWidth) / 2)
      let top = Math.max(12, (height - cardHeight) / 2)
      if (rect) {
        if (mobile) top = Math.max(12, height - cardHeight - 12)
        else if (width - rect.right >= cardWidth + 32) {
          left = rect.right + 20
          top = rect.top
        } else if (rect.left >= cardWidth + 32) {
          left = rect.left - cardWidth - 20
          top = rect.top
        } else if (height - rect.bottom >= cardHeight + 32) top = rect.bottom + 20
        else if (rect.top >= cardHeight + 32) top = rect.top - cardHeight - 20
        else {
          left = width - cardWidth - 16
          top = height - cardHeight - 16
        }
      }
      top = Math.max(12, Math.min(top, height - cardHeight - 12))
      left = Math.max(12, Math.min(left, width - cardWidth - 12))
      const targetTop = rect ? Math.max(8, rect.top - 6) : 0
      const targetBottom = rect ? Math.min(mobile ? top - 12 : height - 8, rect.bottom + 6) : 0
      const targetLeft = rect ? Math.max(8, rect.left - 6) : 0
      const targetRight = rect ? Math.min(width - 8, rect.right + 6) : 0
      setPosition({
        target:
          rect && targetBottom > targetTop && targetRight > targetLeft
            ? {
                left: targetLeft,
                top: targetTop,
                width: targetRight - targetLeft,
                height: targetBottom - targetTop,
              }
            : null,
        card: { left, top },
      })
    }
    const schedule = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(update)
    }
    const observer = new MutationObserver(schedule)
    const main = document.getElementById('main-content')
    if (main) observer.observe(main, { childList: true, subtree: true, attributes: true })
    const resize = new ResizeObserver(schedule)
    if (main) resize.observe(main)
    if (cardRef.current) resize.observe(cardRef.current)
    window.addEventListener('resize', schedule)
    window.addEventListener('scroll', schedule, true)
    schedule()
    headingRef.current?.focus({ preventScroll: true })
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      resize.disconnect()
      window.removeEventListener('resize', schedule)
      window.removeEventListener('scroll', schedule, true)
    }
  }, [step])

  return (
    <TutorialDialog title={`Panduan ${guide.title}`} spotlight onClose={onClose}>
      {position?.target ? (
        <div aria-hidden="true" className="tutorial-highlight" style={position.target} />
      ) : (
        <div aria-hidden="true" className="tutorial-shade" />
      )}
      <div ref={cardRef} className="tutorial-card" style={position?.card}>
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="rounded-full bg-blue-soft px-3 py-1 text-xs font-bold text-action">
            {guide.title}
          </span>
          <Button variant="ghost" aria-label="Tutup panduan" onClick={onClose} className="px-3">
            <X size={18} />
          </Button>
        </div>
        <div aria-live="polite" aria-atomic="true">
          <p className="mb-2 text-xs font-bold text-muted-ink">
            LANGKAH {index + 1} DARI {indices.length}
          </p>
          <h3 ref={headingRef} tabIndex={-1} className="text-xl">
            {step.title}
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-muted-ink">{step.description}</p>
          {position && !position.target && (
            <p className="mt-3 rounded-control bg-blue-soft p-3 text-xs">
              Bagian ini belum terlihat pada kondisi halaman sekarang. Kamu bisa lanjut, atau tutup
              panduan untuk melengkapi data maupun membuka bagian tersebut.
            </p>
          )}
        </div>
        <div className="my-5 flex gap-1.5" aria-hidden="true">
          {indices.map((value, i) => (
            <span
              key={value}
              className={`h-1.5 flex-1 rounded-full ${i <= index ? 'bg-action' : 'bg-stroke'}`}
            />
          ))}
        </div>
        <div className="flex justify-between gap-3">
          <Button
            variant="secondary"
            disabled={index === 0}
            onClick={() => setIndex(index - 1)}
            className="px-3 text-sm"
          >
            <ArrowLeft size={16} />
            Kembali
          </Button>
          <Button
            onClick={() => (index === indices.length - 1 ? onClose() : setIndex(index + 1))}
            className="px-4 text-sm"
          >
            {index === indices.length - 1 ? 'Selesai' : 'Lanjut'}
            <ArrowRight size={16} />
          </Button>
        </div>
        <Button variant="ghost" onClick={onLibrary} className="mt-3 w-full text-sm">
          <BookOpen size={16} />
          Pilih panduan lain
        </Button>
      </div>
    </TutorialDialog>
  )
}
