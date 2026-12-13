import { useState, type ReactElement } from 'react'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Skeleton from '@mui/material/Skeleton'
import Slider from '@mui/material/Slider'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { hasActiveFilters, PRICE_CEILING, type CatalogAction, type CatalogFilters } from '@/components/catalog/catalog-filters'
import SearchField from '@/components/catalog/search-field'
import type { CategoryResponse } from '@/payloads/responses/product'

/** Properties of {@link FilterPanel}. */
interface FilterPanelProps {
  /** Applied filters. */
  readonly filters: CatalogFilters
  /** Categories to choose from; `undefined` while loading. */
  readonly categories: readonly CategoryResponse[] | undefined
  /** Applies a change of the filters. */
  readonly onChange: (action: CatalogAction) => void
}

/**
 * Formats a slider bound.
 *
 * @param value bound in dollars.
 * @returns the label, with "+" on the open upper end.
 */
const priceLabel = (value: number): string => (value >= PRICE_CEILING ? `$${String(PRICE_CEILING)}+` : `$${String(value)}`)

/**
 * Catalog filters: name search, category chips and price range. Shown as a sidebar on desktop and inside a drawer
 * on phones.
 *
 * @param props applied filters, categories and the change handler.
 * @returns the filter panel.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
export default function FilterPanel({ filters, categories, onChange }: FilterPanelProps): ReactElement {
  // The slider moves freely while dragging and searches once released.
  const [price, setPrice] = useState<readonly [number, number]>(filters.price)
  const [appliedPrice, setAppliedPrice] = useState(filters.price)
  // Adopt outside changes (URL, "Clear filters") while rendering; `filters.price` is a new array on every render.
  if (filters.price[0] !== appliedPrice[0] || filters.price[1] !== appliedPrice[1]) {
    setAppliedPrice(filters.price)
    setPrice(filters.price)
  }

  return (
    <Stack spacing={3.5} component="section" aria-label="Filters">
      <SearchField value={filters.name} onSearch={(name) => onChange({ type: 'name.set', name })} />

      <Stack spacing={1.5}>
        <Typography variant="subtitle2" component="h2">
          Category
        </Typography>
        <Stack direction="row" useFlexGap sx={{ flexWrap: 'wrap', gap: 1 }}>
          {categories === undefined ? (
            <Skeleton variant="rounded" width="100%" height={72} aria-label="Loading categories" />
          ) : (
            [{ id: null, name: 'All' }, ...categories].map((category) => {
              const selected = filters.categoryId === category.id
              return (
                <Chip
                  key={category.id ?? 'all'}
                  label={category.name}
                  clickable
                  aria-pressed={selected}
                  color={selected ? 'primary' : 'default'}
                  variant={selected ? 'filled' : 'outlined'}
                  onClick={() => onChange({ type: 'category.set', categoryId: category.id })}
                />
              )
            })
          )}
        </Stack>
      </Stack>

      <Stack spacing={1}>
        <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
          <Typography variant="subtitle2" component="h2">
            Price
          </Typography>
          <Typography variant="body2" color="text.secondary" data-testid="price-range">
            {priceLabel(price[0])} – {priceLabel(price[1])}
          </Typography>
        </Stack>
        <Slider
          value={[...price]}
          min={0}
          max={PRICE_CEILING}
          step={5}
          disableSwap
          getAriaLabel={(index) => (index === 0 ? 'Minimum price' : 'Maximum price')}
          getAriaValueText={priceLabel}
          onChange={(_event, value) => setPrice(value as [number, number])}
          onChangeCommitted={(_event, value) => onChange({ type: 'price.set', price: value as [number, number] })}
          sx={{ mx: 1, width: 'auto' }}
        />
      </Stack>

      {hasActiveFilters(filters) && (
        <Button variant="outlined" onClick={() => onChange({ type: 'filters.reset' })}>
          Clear filters
        </Button>
      )}
    </Stack>
  )
}
