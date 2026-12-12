import type { ReactElement } from 'react'
import Avatar from '@mui/material/Avatar'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Chip from '@mui/material/Chip'
import Container from '@mui/material/Container'
import Skeleton from '@mui/material/Skeleton'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import ErrorState from '@/components/ui/error-state'
import type { Role } from '@/payloads/responses/auth'
import { useGetCurrentUserQuery } from '@/services/auth'
import { errorMessage } from '@/utils/error-message'
import { initials } from '@/utils/initials'

/** Label shown for each role. */
const ROLE_LABELS: Record<Role, string> = { CUSTOMER: 'Customer', ADMIN: 'Administrator' }

/**
 * Private profile screen, read fresh from `GET /api/auth/me`.
 *
 * @returns the account page.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
export default function AccountPage(): ReactElement {
  const { data: user, isLoading, error, refetch } = useGetCurrentUserQuery()

  return (
    <Container maxWidth="sm" sx={{ py: { xs: 5, md: 8 } }}>
      <Typography variant="h4" component="h1" sx={{ mb: 3 }}>
        My account
      </Typography>
      {error ? (
        <ErrorState message={errorMessage(error, 'We could not load your account.')} onRetry={() => void refetch()} />
      ) : (
        <Card data-testid="account-profile">
          <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
            <Stack direction="row" spacing={2.5} sx={{ alignItems: 'center' }}>
              {isLoading || !user ? (
                <>
                  <Skeleton variant="circular" width={64} height={64} />
                  <Stack sx={{ flex: 1 }} aria-label="Loading account">
                    <Skeleton width="60%" height={32} />
                    <Skeleton width="80%" />
                  </Stack>
                </>
              ) : (
                <>
                  <Avatar sx={{ width: 64, height: 64, bgcolor: 'primary.main', fontSize: '1.5rem' }}>
                    {initials(user.fullName)}
                  </Avatar>
                  <Stack spacing={0.5} sx={{ minWidth: 0 }}>
                    <Typography variant="h5" component="p" noWrap>
                      {user.fullName}
                    </Typography>
                    <Typography color="text.secondary" noWrap>
                      {user.email}
                    </Typography>
                    <Chip
                      label={ROLE_LABELS[user.role]}
                      size="small"
                      color="secondary"
                      sx={{ alignSelf: 'flex-start' }}
                    />
                  </Stack>
                </>
              )}
            </Stack>
          </CardContent>
        </Card>
      )}
    </Container>
  )
}
