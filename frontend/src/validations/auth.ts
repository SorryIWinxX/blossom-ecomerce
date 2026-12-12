import { z } from 'zod'

/** Limits shared with the backend validators and the `users` table. */
export const AUTH_LIMITS = { emailMax: 160, fullNameMax: 120, passwordMin: 8, passwordMax: 72 } as const

/** Trimmed, required email of at most {@link AUTH_LIMITS.emailMax} characters. */
const email = z
  .string()
  .trim()
  .min(1, 'Email is required')
  .max(AUTH_LIMITS.emailMax, `Email can have at most ${String(AUTH_LIMITS.emailMax)} characters`)
  .pipe(z.email('Enter a valid email address'))

/**
 * Login form: a valid email and a non-empty password. The password strength is not checked here, so accounts
 * created under older rules can still sign in.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Password is required'),
})

export type LoginForm = z.infer<typeof loginSchema>

/**
 * Registration form, with the same limits as the backend plus a matching confirmation.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
export const registerSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(1, 'Full name is required')
      .max(AUTH_LIMITS.fullNameMax, `Full name can have at most ${String(AUTH_LIMITS.fullNameMax)} characters`),
    email,
    password: z
      .string()
      .min(AUTH_LIMITS.passwordMin, `Use at least ${String(AUTH_LIMITS.passwordMin)} characters`)
      .max(AUTH_LIMITS.passwordMax, `Use at most ${String(AUTH_LIMITS.passwordMax)} characters`),
    confirmPassword: z.string().min(1, 'Confirm your password'),
  })
  .refine((form) => form.password === form.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })

export type RegisterForm = z.infer<typeof registerSchema>
