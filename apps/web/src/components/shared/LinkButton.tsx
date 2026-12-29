import type { ComponentProps } from 'react'
import { Link } from 'react-router-dom'
import { buttonStyles, type ButtonVariant } from '@/components/ui/button'

type LinkButtonProps = ComponentProps<typeof Link> & { variant?: ButtonVariant }

export function LinkButton({ variant, className, ...props }: LinkButtonProps) {
  return <Link className={buttonStyles({ variant, className })} {...props} />
}
