import { useCallback, useState, type ReactElement } from 'react'
import { useSearchParams } from 'react-router'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Container from '@mui/material/Container'
import Drawer from '@mui/material/Drawer'
import IconButton from '@mui/material/IconButton'
import MenuItem from '@mui/material/MenuItem'
import Pagination from '@mui/material/Pagination'
import Skeleton from '@mui/material/Skeleton'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import CloseRoundedIcon from '@mui/icons-material/CloseRounded'
import TuneRoundedIcon from '@mui/icons-material/TuneRounded'
import fernCurl from '@/assets/illustrations/fern-curl.svg'
import {
  catalogReducer,
  hasActiveFilters,
  parseFilters,
  SORT_OPTIONS,
  toSearchParams,
  toSearchRequest,
  type CatalogAction,
} from '@/components/catalog/catalog-filters'
import FilterPanel from '@/components/catalog/filter-panel'
import ProductCard from '@/components/catalog/product-card'
import ErrorState from '@/components/ui/error-state'
import type { ProductSort } from '@/payloads/requests/product-search'
import { useGetCategoriesQuery, useSearchProductsQuery } from '@/services/products'
import { errorMessage } from '@/utils/error-message'

/** Responsive grid of product cards. */
const gridSx = {
  display: 'grid',
  gap: { xs: 2, sm: 3 },
  gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
} as const

/**
 * Placeholder grid shown during the first load.
 *
 * @returns skeleton cards.
 */
function CatalogSkeleton(): ReactElement {
  return (
    <Box sx={gridSx} aria-label="Loading products">
      {Array.from({ length: 6 }, (_, index) => (
        <Card key={index}>
          <Skeleton variant="rectangular" sx={{ aspectRatio: '4 / 3', height: 'auto' }} />
          <CardContent>
            <Skeleton width="40%" />
            <Skeleton width="80%" height={32} />
            <Skeleton width="30%" />
          </CardContent>
        </Card>
      ))}
    </Box>
  )
}

/**
 * Product catalog: searchable, filterable and paged. Filters live in the URL, so every search can be shared and
 * the browser's back button walks through previous searches.
 *
 * @returns the catalog page.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
export default function CatalogPage(): ReactElement {
  const [params, setParams] = useSearchParams()
  const filters = parseFilters(params)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const { data: categories } = useGetCategoriesQuery()
  const { data, isLoading, isFetching, error, refetch } = useSearchProductsQuery(toSearchRequest(filters))

  const dispatch = useCallback(
    (action: CatalogAction): void => {
      setParams((current) => toSearchParams(catalogReducer(parseFilters(current), action)))
      if (action.type === 'page.set') window.scrollTo({ top: 0, behavior: 'smooth' })
    },
    [setParams],
  )

  const panel = <FilterPanel filters={filters} categories={categories} onChange={dispatch} />

  let results: ReactElement
  if (error) {
    results = <ErrorState message={errorMessage(error, 'We could not load the products.')} onRetry={() => void refetch()} />
  } else if (isLoading || !data) {
    results = <CatalogSkeleton />
  } else if (data.content.length === 0) {
    results = (
      <Stack data-testid="catalog-empty" spacing={2} sx={{ alignItems: 'center', textAlign: 'center', py: 8 }}>
        <Box component="img" src={fernCurl} alt="" sx={{ width: 120, opacity: 0.8 }} />
        <Typography variant="h5" component="h2">
          No flowers match your search
        </Typography>
        <Typography color="text.secondary">Try another name, category or price range.</Typography>
        {hasActiveFilters(filters) && (
          <Button variant="contained" onClick={() => dispatch({ type: 'filters.reset' })}>
            Clear filters
          </Button>
        )}
      </Stack>
    )
  } else {
    results = (
      <Stack spacing={4}>
        <Box sx={{ ...gridSx, opacity: isFetching ? 0.55 : 1, transition: 'opacity 200ms ease' }} aria-busy={isFetching}>
          {data.content.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </Box>
        {data.totalPages > 1 && (
          <Pagination
            count={data.totalPages}
            page={filters.page}
            onChange={(_event, page) => dispatch({ type: 'page.set', page })}
            color="primary"
            shape="rounded"
            sx={{ alignSelf: 'center' }}
          />
        )}
      </Stack>
    )
  }

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{ mb: 4, alignItems: { sm: 'flex-end' }, justifyContent: 'space-between' }}
      >
        <Box>
          <Typography variant="h3" component="h1">
            Shop
          </Typography>
          <Typography color="text.secondary" data-testid="catalog-count" aria-live="polite">
            {data ? `${String(data.totalElements)} ${data.totalElements === 1 ? 'product' : 'products'}` : ' '}
          </Typography>
        </Box>
        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
          <Button
            variant="outlined"
            startIcon={<TuneRoundedIcon />}
            onClick={() => setDrawerOpen(true)}
            sx={{ display: { md: 'none' } }}
          >
            Filters
          </Button>
          <TextField
            select
            size="small"
            label="Sort by"
            value={filters.sort}
            onChange={(event) => dispatch({ type: 'sort.set', sort: event.target.value as ProductSort })}
            sx={{ minWidth: 200 }}
          >
            {SORT_OPTIONS.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>
        </Stack>
      </Stack>

      <Box sx={{ display: 'grid', gap: 4, gridTemplateColumns: { xs: '1fr', md: '280px 1fr' }, alignItems: 'start' }}>
        <Card sx={{ display: { xs: 'none', md: 'block' }, position: 'sticky', top: 96 }}>
          <CardContent sx={{ p: 3 }}>{panel}</CardContent>
        </Card>
        <Box>{results}</Box>
      </Box>

      <Drawer
        anchor="bottom"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        slotProps={{ paper: { sx: { borderTopLeftRadius: 24, borderTopRightRadius: 24, p: 3, maxHeight: '85dvh' } } }}
      >
        <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Typography variant="h6" component="h2">
            Filters
          </Typography>
          <IconButton aria-label="Close filters" onClick={() => setDrawerOpen(false)}>
            <CloseRoundedIcon />
          </IconButton>
        </Stack>
        {panel}
        <Button variant="contained" size="large" sx={{ mt: 3 }} onClick={() => setDrawerOpen(false)}>
          Show results
        </Button>
      </Drawer>
    </Container>
  )
}
