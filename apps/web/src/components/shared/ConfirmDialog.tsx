import { useEffect, useId, useRef, useState, type PropsWithChildren } from 'react'
import { Button } from '@/components/ui/button'
import { Notice } from './WorkspaceUi'

export function ConfirmDialog({
  title,
  children,
  confirmLabel,
  onConfirm,
  onClose,
}: PropsWithChildren<{
  title: string
  confirmLabel: string
  onConfirm: () => Promise<unknown> | void
  onClose: () => void
}>) {
  const ref = useRef<HTMLDialogElement>(null)
  const cancelRef = useRef<HTMLButtonElement>(null)
  const lock = useRef(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const id = useId()
  useEffect(() => {
    const previous = document.activeElement
    ref.current?.showModal()
    cancelRef.current?.focus()
    return () => {
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus()
    }
  }, [])
  async function confirm() {
    if (lock.current) return
    lock.current = true
    setPending(true)
    try {
      await onConfirm()
      onClose()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Perubahan belum tersimpan.')
    } finally {
      lock.current = false
      setPending(false)
    }
  }
  return (
    <dialog
      ref={ref}
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-description`}
      onCancel={(e) => {
        e.preventDefault()
        if (!pending) onClose()
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-panel border border-stroke bg-surface p-6 text-ink shadow-popover backdrop:bg-ink/40"
    >
      <h2 id={`${id}-title`} className="text-xl">
        {title}
      </h2>
      <div id={`${id}-description`} className="my-4 space-y-3 text-muted-ink">
        {children}
      </div>
      {error && <Notice danger>{error}</Notice>}
      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <Button ref={cancelRef} variant="secondary" disabled={pending} onClick={onClose}>
          Batal
        </Button>
        <Button isLoading={pending} onClick={() => void confirm()}>
          {confirmLabel}
        </Button>
      </div>
    </dialog>
  )
}
