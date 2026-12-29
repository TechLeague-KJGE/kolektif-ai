import { useState, type ComponentProps } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { Input } from '@/components/ui/input'

type PasswordFieldProps = Omit<ComponentProps<typeof Input>, 'type' | 'id'> & {
  id: string
  label: string
  error?: string
}

export function PasswordField({ id, label, error, ...props }: PasswordFieldProps) {
  const [isVisible, setIsVisible] = useState(false)
  const Icon = isVisible ? EyeOff : Eye

  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-bold">
        {label}
      </label>
      <div className="relative">
        <Input
          {...props}
          id={id}
          type={isVisible ? 'text' : 'password'}
          className="pr-14"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
        />
        <button
          type="button"
          onClick={() => setIsVisible(!isVisible)}
          aria-label={`${isVisible ? 'Sembunyikan' : 'Tampilkan'} ${label.toLowerCase()}`}
          aria-controls={id}
          className="absolute right-0.5 top-0.5 inline-flex size-11 items-center justify-center rounded-control text-muted-ink hover:bg-blue-soft hover:text-action-hover"
        >
          <Icon size={20} aria-hidden="true" />
        </button>
      </div>
      {error && (
        <p id={`${id}-error`} className="mt-2 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  )
}
