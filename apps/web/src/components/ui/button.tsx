import type { ComponentProps } from 'react'
import { LoaderCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

const variants = {
  primary: 'bg-action text-white hover:bg-action-hover',
  secondary: 'border border-control bg-surface text-ink hover:bg-blue-soft',
  ghost: 'text-link hover:bg-blue-soft',
  marketing: 'rounded-full bg-accent text-on-accent hover:bg-accent-soft',
  danger: 'bg-danger text-white hover:opacity-90',
}

export type ButtonVariant = keyof typeof variants

export function buttonStyles({
  variant = 'primary',
  className,
}: { variant?: ButtonVariant; className?: string } = {}) {
  return cn(
    'inline-flex min-h-12 items-center justify-center gap-2 rounded-control px-5 py-3 text-base font-bold transition-colors duration-150 motion-reduce:transition-none disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer',
    variants[variant],
    className,
  )
}

type ButtonProps = ComponentProps<'button'> & {
  variant?: ButtonVariant
  isLoading?: boolean
}

export function Button({
  className,
  variant = 'primary',
  type = 'button',
  isLoading = false,
  disabled,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      className={buttonStyles({ variant, className })}
      {...props}
    >
      {isLoading && (
        <LoaderCircle
          size={18}
          aria-hidden="true"
          className="animate-spin motion-reduce:animate-none"
        />
      )}
      {children}
    </button>
  )
}
