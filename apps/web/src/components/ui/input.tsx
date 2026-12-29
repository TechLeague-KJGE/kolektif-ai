import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

export function Input({ className, ...props }: ComponentProps<'input'>) {
  return (
    <input
      className={cn(
        'block min-h-12 w-full min-w-0 rounded-control border border-control bg-surface px-3 py-2.5 text-base text-ink placeholder:text-muted-ink aria-invalid:border-danger aria-invalid:bg-danger-soft disabled:cursor-not-allowed disabled:bg-canvas disabled:text-muted-ink',
        className,
      )}
      {...props}
    />
  )
}
