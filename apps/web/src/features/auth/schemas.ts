import { z } from 'zod'

// Validasi pratinjau saja. Kebijakan sandi akun asli mengikuti konfigurasi Supabase.
export const accountPreviewSchema = z
  .object({
    mode: z.enum(['login', 'register']),
    name: z.string().trim(),
    email: z.string().trim().pipe(z.email('Masukkan alamat email yang valid.')),
    password: z.string().min(1, 'Masukkan kata sandi.'),
    confirmPassword: z.string(),
  })
  .superRefine((values, context) => {
    if (values.mode !== 'register') return
    if (!values.name)
      context.addIssue({ code: 'custom', path: ['name'], message: 'Masukkan nama pemilik.' })
    if (!values.confirmPassword) {
      context.addIssue({ code: 'custom', path: ['confirmPassword'], message: 'Ulangi kata sandi.' })
    } else if (values.password !== values.confirmPassword) {
      context.addIssue({
        code: 'custom',
        path: ['confirmPassword'],
        message: 'Kata sandi belum sama. Periksa kembali.',
      })
    }
  })

export type AccountPreviewValues = z.infer<typeof accountPreviewSchema>
