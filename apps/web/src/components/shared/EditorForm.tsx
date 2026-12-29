import { useId, useMemo, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Notice } from './WorkspaceUi'

export type EditorField = {
  name: string
  label: string
  type?: 'text' | 'number' | 'email' | 'date' | 'datetime-local' | 'textarea' | 'select'
  value?: string | number
  optional?: boolean
  min?: number
  max?: number
  step?: number
  hint?: string
  disabled?: boolean
  fullWidth?: boolean
  options?: { value: string; label: string }[]
}
export function EditorForm({
  fields,
  onSave,
  onCancel,
  submitLabel = 'Simpan',
  successMessage = 'Perubahan simulasi tersimpan.',
}: {
  fields: EditorField[]
  onSave: (values: Record<string, string>) => Promise<unknown>
  onCancel?: () => void
  submitLabel?: string
  successMessage?: string
}) {
  const id = useId()
  const lock = useRef(false)
  const [result, setResult] = useState('')
  const [failure, setFailure] = useState('')
  const schema = useMemo(
    () =>
      z.record(z.string(), z.string()).superRefine((values, context) => {
        for (const field of fields) {
          const value = values[field.name]?.trim() ?? ''
          let message = ''
          if (!value && !field.optional) message = 'Isian ini wajib dilengkapi.'
          else if (value && field.type === 'number') {
            const number = Number(value)
            if (
              !Number.isFinite(number) ||
              number < (field.min ?? 0) ||
              number > (field.max ?? 1e12)
            )
              message = `Isi angka antara ${field.min ?? 0} dan ${field.max ?? 1e12}.`
            else if (field.step === 1 && !Number.isInteger(number)) message = 'Gunakan angka bulat.'
            else if (
              field.step === 0.001 &&
              Math.abs(number * 1000 - Math.round(number * 1000)) > 0.000001
            )
              message = 'Maksimal tiga angka desimal.'
          } else if (value && field.type === 'email' && !z.email().safeParse(value).success)
            message = 'Masukkan email yang valid.'
          else if (
            value &&
            (field.type === 'date' || field.type === 'datetime-local') &&
            !Number.isFinite(Date.parse(value))
          )
            message = 'Masukkan tanggal yang valid.'
          if (message) context.addIssue({ code: 'custom', path: [field.name], message })
        }
      }),
    [fields],
  )
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Record<string, string>>({
    resolver: zodResolver(schema),
    defaultValues: Object.fromEntries(fields.map((f) => [f.name, String(f.value ?? '')])),
  })
  async function save(values: Record<string, string>) {
    if (lock.current) return
    lock.current = true
    setFailure('')
    setResult('')
    try {
      await onSave(values)
      setResult(successMessage)
    } catch (error) {
      setFailure(
        error instanceof z.ZodError
          ? error.issues.map((i) => i.message).join(' ')
          : error instanceof Error
            ? error.message
            : 'Perubahan belum tersimpan. Periksa kembali.',
      )
    } finally {
      lock.current = false
    }
  }
  return (
    <form noValidate onSubmit={handleSubmit(save)} aria-busy={isSubmitting} className="space-y-5">
      <fieldset disabled={isSubmitting} className="editor-fields grid min-w-0 gap-4 sm:grid-cols-2">
        <legend className="sr-only">Isian data</legend>
        {fields.map((field) => {
          const inputId = `${id}-${field.name}`
          const error = errors[field.name]?.message
          const props = {
            id: inputId,
            ...register(field.name),
            'aria-invalid': Boolean(error),
            'aria-describedby': `${inputId}-hint`,
            required: !field.optional,
            disabled: field.disabled,
          }
          return (
            <div
              key={field.name}
              className={field.type === 'textarea' || field.fullWidth ? 'sm:col-span-full' : ''}
            >
              <label htmlFor={inputId} className="mb-2 block text-sm font-bold">
                {field.label}
                {field.optional ? ' (opsional)' : ''}
              </label>
              {field.type === 'select' ? (
                <select {...props} className="takita-select">
                  {field.optional && <option value="">Belum ditentukan</option>}
                  {field.options?.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              ) : field.type === 'textarea' ? (
                <textarea {...props} rows={3} className="takita-select resize-y" />
              ) : (
                <Input
                  {...props}
                  type={field.type ?? 'text'}
                  min={field.min}
                  max={field.max}
                  step={field.step}
                />
              )}
              <p
                id={`${inputId}-hint`}
                className={error ? 'mt-1 text-sm text-danger' : 'mt-1 text-xs text-muted-ink'}
              >
                {error ?? field.hint}
              </p>
            </div>
          )
        })}
      </fieldset>
      {failure && <Notice danger>{failure}</Notice>}
      {result && <Notice>{result}</Notice>}
      <div className="flex flex-wrap gap-3">
        {onCancel && (
          <Button variant="secondary" disabled={isSubmitting} onClick={onCancel}>
            Batal
          </Button>
        )}
        <Button type="submit" isLoading={isSubmitting}>
          {submitLabel}
        </Button>
      </div>
    </form>
  )
}
