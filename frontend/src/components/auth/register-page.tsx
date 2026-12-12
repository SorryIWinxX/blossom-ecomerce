import type { ReactElement } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Navigate, Link as RouterLink, useLocation } from 'react-router'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import AuthLayout from '@/components/auth/auth-layout'
import PasswordField from '@/components/auth/password-field'
import { redirectTarget } from '@/components/auth/redirect-target'
import { useRegisterMutation } from '@/services/auth'
import { selectSession, signedIn } from '@/store/auth-slice'
import { errorMessage } from '@/utils/error-message'
import { AUTH_LIMITS, registerSchema, type RegisterForm } from '@/validations/auth'

/**
 * Sign-up screen for customers. The new account is signed in straight away.
 *
 * @returns the registration page.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
export default function RegisterPage(): ReactElement {
  const dispatch = useAppDispatch()
  const location = useLocation()
  const session = useAppSelector(selectSession)
  const [registerAccount, { isLoading, error }] = useRegisterMutation()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterForm>({ resolver: zodResolver(registerSchema), mode: 'onTouched' })

  if (session) return <Navigate to={redirectTarget(location)} replace />

  const onSubmit = handleSubmit(async ({ fullName, email, password }) => {
    try {
      dispatch(signedIn(await registerAccount({ fullName, email, password }).unwrap()))
    } catch {
      // The mutation state already holds the error shown above the form.
    }
  })

  const { ref: fullNameRef, ...fullName } = register('fullName')
  const { ref: emailRef, ...email } = register('email')
  const { ref: passwordRef, ...password } = register('password')
  const { ref: confirmRef, ...confirmPassword } = register('confirmPassword')

  return (
    <AuthLayout title="Create your account" subtitle="Join Blossom to place orders and track them.">
      <Stack component="form" noValidate spacing={2.5} onSubmit={(event) => void onSubmit(event)}>
        {error && (
          <Alert severity="error">{errorMessage(error, 'We could not create your account. Please try again.')}</Alert>
        )}
        <TextField
          {...fullName}
          inputRef={fullNameRef}
          label="Full name"
          autoComplete="name"
          autoFocus
          error={Boolean(errors.fullName)}
          helperText={errors.fullName?.message}
        />
        <TextField
          {...email}
          inputRef={emailRef}
          label="Email"
          type="email"
          autoComplete="email"
          error={Boolean(errors.email)}
          helperText={errors.email?.message}
        />
        <PasswordField
          {...password}
          inputRef={passwordRef}
          label="Password"
          autoComplete="new-password"
          error={Boolean(errors.password)}
          helperText={errors.password?.message ?? `At least ${String(AUTH_LIMITS.passwordMin)} characters`}
        />
        <PasswordField
          {...confirmPassword}
          inputRef={confirmRef}
          label="Confirm password"
          autoComplete="new-password"
          error={Boolean(errors.confirmPassword)}
          helperText={errors.confirmPassword?.message}
        />
        <Button type="submit" variant="contained" size="large" loading={isLoading}>
          Create account
        </Button>
        <Typography variant="body2" sx={{ textAlign: 'center' }}>
          Already have an account?{' '}
          <Link component={RouterLink} to="/login" state={location.state as unknown}>
            Sign in
          </Link>
        </Typography>
      </Stack>
    </AuthLayout>
  )
}
