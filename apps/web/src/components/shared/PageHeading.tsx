import { useEffect, useRef, type PropsWithChildren } from 'react'
import { cn } from '@/lib/utils'

export function PageHeading({
  title,
  className,
  children,
}: PropsWithChildren<{ title: string; className?: string }>) {
  const headingRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    document.title = `${title} · Takita`
    window.scrollTo(0, 0)
    headingRef.current?.focus({ preventScroll: true })
  }, [title])

  return (
    <h1
      ref={headingRef}
      tabIndex={-1}
      className={cn('focus:outline-none focus:shadow-none', className)}
    >
      {children}
    </h1>
  )
}
