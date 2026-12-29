import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { CircleHelp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { getGuide, type TutorialGuide } from '../guides'
import type { TutorialSession } from '../tutorial-session'
import { TutorialHub } from './TutorialHub'
import { findTutorialTarget, TutorialSpotlight } from './TutorialSpotlight'

type View = { kind: 'closed' } | { kind: 'hub' } | { kind: 'tour'; indices: number[]; step: number }

function requestedStep(state: unknown, guide?: TutorialGuide) {
  if (!state || typeof state !== 'object' || !('tutorialStep' in state)) return null
  const step = state.tutorialStep
  return typeof step === 'number' &&
    Number.isInteger(step) &&
    step >= 0 &&
    guide &&
    step < guide.steps.length
    ? step
    : null
}

// Parent memberi key per pengguna/usaha/path agar panduan lama langsung ditutup saat berpindah.
export function Tutorial({ session, ready }: { session: TutorialSession; ready: boolean }) {
  const location = useLocation()
  const navigate = useNavigate()
  const guide = getGuide(location.pathname)
  const [view, setView] = useState<View>(() => {
    const step = requestedStep(location.state, guide)
    return step !== null && guide
      ? { kind: 'tour', indices: guide.steps.map((_, i) => i), step }
      : { kind: 'closed' }
  })

  useEffect(() => {
    if (requestedStep(location.state, getGuide(location.pathname)) !== null) {
      navigate(`${location.pathname}${location.search}`, { replace: true, state: null })
    }
  }, [location.pathname, location.search, location.state, navigate])

  useEffect(() => {
    const current = getGuide(location.pathname)
    if (
      !current ||
      !ready ||
      !session.automatic ||
      session.visited.has(current.path) ||
      view.kind !== 'closed'
    )
      return
    let frame = 0
    const check = () => {
      if (session.visited.has(current.path) || document.querySelector('dialog[open]')) return
      const indices = current.steps.flatMap((step, index) =>
        findTutorialTarget(step.target) ? [index] : [],
      )
      if (!indices.length) return
      session.visited.add(current.path)
      setView({ kind: 'tour', indices, step: 0 })
    }
    const schedule = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(check)
    }
    const observer = new MutationObserver(schedule)
    observer.observe(document.body, { childList: true, subtree: true, attributes: true })
    schedule()
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [location.pathname, ready, session, view.kind])

  function close() {
    if (guide) session.visited.add(guide.path)
    setView({ kind: 'closed' })
  }
  function start(selected: TutorialGuide, step: number) {
    session.visited.add(selected.path)
    if (selected.path !== location.pathname) {
      navigate(selected.path, { state: { tutorialStep: step } })
    } else setView({ kind: 'tour', indices: selected.steps.map((_, i) => i), step })
  }
  return (
    <>
      <Button
        data-tour-trigger
        variant="ghost"
        onClick={() => setView({ kind: 'hub' })}
        aria-haspopup="dialog"
        aria-label="Panduan"
        title="Panduan"
        className="size-11 min-h-11 shrink-0 gap-2 p-0 text-sm sm:w-auto sm:px-3"
      >
        <CircleHelp size={20} aria-hidden="true" />
        <span className="hidden sm:inline">Panduan</span>
      </Button>
      {view.kind === 'hub' && (
        <TutorialHub current={guide} ready={ready} onStart={start} onClose={close} />
      )}
      {view.kind === 'tour' && guide && (
        <TutorialSpotlight
          guide={guide}
          indices={view.indices}
          initialStep={view.step}
          onClose={close}
          onLibrary={() => setView({ kind: 'hub' })}
        />
      )}
    </>
  )
}
