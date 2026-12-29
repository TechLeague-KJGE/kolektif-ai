import { useEffect, useId, useRef, type PropsWithChildren } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export function TutorialDialog({
  title,
  onClose,
  spotlight = false,
  children,
}: PropsWithChildren<{ title: string; onClose: () => void; spotlight?: boolean }>) {
  const ref = useRef<HTMLDialogElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const id = useId()
  useEffect(() => {
    const previous = document.activeElement
    const dialog = ref.current
    dialog?.showModal()
    closeRef.current?.focus({ preventScroll: true })
    return () => {
      dialog?.close()
      const trigger = document.querySelector<HTMLButtonElement>('[data-tour-trigger]')
      if (trigger) trigger.focus({ preventScroll: true })
      else if (previous instanceof HTMLElement && previous.isConnected)
        previous.focus({ preventScroll: true })
    }
  }, [])
  return createPortal(
    <dialog
      ref={ref}
      aria-labelledby={id}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      className={cn('tutorial-dialog', spotlight && 'tutorial-dialog-spotlight')}
    >
      <div
        className={cn(
          'flex shrink-0 items-center justify-between gap-3 border-b border-stroke px-4 py-2 md:p-4 md:px-6',
          spotlight && 'sr-only',
        )}
      >
        <h2 id={id} className="text-lg">
          {title}
        </h2>
        {!spotlight && (
          <Button
            ref={closeRef}
            variant="ghost"
            aria-label="Tutup panduan"
            onClick={onClose}
            className="size-11 min-h-11 shrink-0 p-0"
          >
            <X size={20} />
          </Button>
        )}
      </div>
      {children}
    </dialog>,
    document.body,
  )
}
