import type { ReactElement } from 'react'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Chip from '@mui/material/Chip'
import Skeleton from '@mui/material/Skeleton'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded'
import ErrorRoundedIcon from '@mui/icons-material/ErrorRounded'
import ErrorState from '@/components/ui/error-state'
import { useGetHealthQuery } from '@/services/health'
import { errorMessage } from '@/utils/error-message'

/** Properties of {@link StatusChip}. */
interface StatusChipProps {
  readonly label: string
  readonly up: boolean
}

/**
 * Coloured chip for one dependency.
 *
 * @param props label and whether the dependency is up.
 * @returns the status chip.
 */
function StatusChip({ label, up }: StatusChipProps): ReactElement {
  return (
    <Chip
      icon={up ? <CheckCircleRoundedIcon /> : <ErrorRoundedIcon />}
      label={`${label}: ${up ? 'online' : 'offline'}`}
      color={up ? 'success' : 'error'}
      variant="outlined"
    />
  )
}

/**
 * Live status of the backend and its database, read from `GET /api/health`. It shows the three data states used
 * across the app: skeleton while loading, error with retry, and the content.
 *
 * @returns the service status card.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
export default function ServiceStatus(): ReactElement {
  const { data, error, isLoading, refetch } = useGetHealthQuery()

  return (
    <Card data-testid="service-status">
      <CardContent sx={{ p: { xs: 3, md: 4 } }}>
        <Typography variant="h6" component="h2" gutterBottom>
          Service status
        </Typography>
        {isLoading && (
          <Stack direction="row" spacing={1} aria-label="Checking service status">
            <Skeleton variant="rounded" width={140} height={32} sx={{ borderRadius: 999 }} />
            <Skeleton variant="rounded" width={160} height={32} sx={{ borderRadius: 999 }} />
          </Stack>
        )}
        {!isLoading && data && (
          <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap', alignItems: 'center' }}>
            <StatusChip label="API" up={data.status === 'UP'} />
            <StatusChip label="Database" up={data.database === 'UP'} />
            <Typography variant="body2" color="text.secondary">
              v{data.version}
            </Typography>
          </Stack>
        )}
        {!isLoading && !data && (
          <ErrorState
            message={errorMessage(error, 'The service status could not be loaded.')}
            onRetry={() => void refetch()}
          />
        )}
      </CardContent>
    </Card>
  )
}
