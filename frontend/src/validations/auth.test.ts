import { describe, expect, it } from 'vitest'
import { loginSchema, registerSchema } from '@/validations/auth'

/** First error message of a failed parse, keyed by field. */
const errorsOf = (result: { success: boolean; error?: { issues: { path: PropertyKey[]; message: string }[] } }) =>
  Object.fromEntries((result.error?.issues ?? []).map((issue) => [String(issue.path[0]), issue.message]))

describe('loginSchema', () => {
  it('trims the email and accepts any non-empty password', () => {
    expect(loginSchema.parse({ email: '  ana@example.com ', password: 'x' })).toEqual({
      email: 'ana@example.com',
      password: 'x',
    })
  })

  it('requires a valid email and a password', () => {
    expect(errorsOf(loginSchema.safeParse({ email: '', password: '' }))).toEqual({
      email: 'Email is required',
      password: 'Password is required',
    })
    expect(errorsOf(loginSchema.safeParse({ email: 'ana@', password: 'x' }))).toEqual({
      email: 'Enter a valid email address',
    })
  })
})

describe('registerSchema', () => {
  const valid = { fullName: 'Ana Gómez', email: 'ana@example.com', password: 'Secret123!', confirmPassword: 'Secret123!' }

  it('accepts a complete registration', () => {
    expect(registerSchema.safeParse(valid).success).toBe(true)
  })

  it('enforces the backend limits', () => {
    expect(
      errorsOf(registerSchema.safeParse({ ...valid, fullName: ' ', password: 'short', confirmPassword: 'short' })),
    ).toEqual({ fullName: 'Full name is required', password: 'Use at least 8 characters' })
    expect(errorsOf(registerSchema.safeParse({ ...valid, fullName: 'a'.repeat(121) }))).toEqual({
      fullName: 'Full name can have at most 120 characters',
    })
  })

  it('requires the confirmation to match the password', () => {
    expect(errorsOf(registerSchema.safeParse({ ...valid, confirmPassword: 'Different1!' }))).toEqual({
      confirmPassword: 'Passwords do not match',
    })
  })
})
