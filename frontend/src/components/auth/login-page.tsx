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
import { useLoginMutation } from '@/services/auth'
import { selectSession, selectSessionExpired, signedIn } from '@/store/auth-slice'
import { errorMessage } from '@/utils/error-message'
import { loginSchema, type LoginForm } from '@/validations/auth'

/**
 * Sign-in screen. Once the session opens, the user goes back to the page that asked for it (or home).
 *
 * @returns the login page.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
export default function LoginPage(): ReactElement {
  const dispatch = useAppDispatch()
  const location = useLocation()
  const session = useAppSelector(selectSession)
  const expired = useAppSelector(selectSessionExpired)
  const [login, { isLoading, error }] = useLoginMutation()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({ resolver: zodResolver(loginSchema), mode: 'onTouched' })

  if (session) return <Navigate to={redirectTarget(location)} replace />

  const onSubmit = handleSubmit(async (form) => {
    try {
      dispatch(signedIn(await login(form).unwrap()))
    } catch {
      // The mutation state already holds the error shown above the form.
    }
  })

  const { ref: emailRef, ...email } = register('email')
  const { ref: passwordRef, ...password } = register('password')

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to shop and follow your orders.">
      <Stack component="form" noValidate spacing={2.5} onSubmit={(event) => void onSubmit(event)}>
        {expired && !error && <Alert severity="info">Your session has expired. Please sign in again.</Alert>}
        {error && <Alert severity="error">{errorMessage(error, 'We could not sign you in. Please try again.')}</Alert>}
        <TextField
          {...email}
          inputRef={emailRef}
          label="Email"
          type="email"
          autoComplete="email"
          autoFocus
          error={Boolean(errors.email)}
          helperText={errors.email?.message}
        />
        <PasswordField
          {...password}
          inputRef={passwordRef}
          label="Password"
          autoComplete="current-password"
          error={Boolean(errors.password)}
          helperText={errors.password?.message}
        />
        <Button type="submit" variant="contained" size="large" loading={isLoading}>
          Sign in
        </Button>
        <Typography variant="body2" sx={{ textAlign: 'center' }}>
          New to Blossom?{' '}
          <Link component={RouterLink} to="/register" state={location.state as unknown}>
            Create an account
          </Link>
        </Typography>
        <Typography variant="caption" color="text.secondary" sx={{ textAlign: 'center' }}>
          Demo customer: customer@blossom.net / Customer123!
        </Typography>
      </Stack>
    </AuthLayout>
  )
}
