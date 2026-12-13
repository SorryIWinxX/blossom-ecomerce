import type { ProductSearchRequest, ProductSort } from '@/payloads/requests/product-search'

/** Products per page. */
export const PAGE_SIZE = 12

/** Upper end of the price slider; at this value the maximum is not applied ("$100+"). */
export const PRICE_CEILING = 100

/** Sort options, in the order the menu shows them. */
export const SORT_OPTIONS: readonly { readonly value: ProductSort; readonly label: string }[] = [
  { value: 'name,asc', label: 'Name: A to Z' },
  { value: 'name,desc', label: 'Name: Z to A' },
  { value: 'price,asc', label: 'Price: low to high' },
  { value: 'price,desc', label: 'Price: high to low' },
  { value: 'createdAt,desc', label: 'Newest' },
]

/** Default sort. */
const DEFAULT_SORT: ProductSort = 'name,asc'

/**
 * Filters of the catalog screen. The URL query string is their single source of truth, so searches can be shared,
 * bookmarked and navigated with the browser buttons.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
export interface CatalogFilters {
  /** Text the product name contains (`q`). */
  readonly name: string
  /** Selected category (`category`), or `null` for all. */
  readonly categoryId: number | null
  /** Price range (`min`, `max`); the maximum equals {@link PRICE_CEILING} when open. */
  readonly price: readonly [number, number]
  /** Sort order (`sort`). */
  readonly sort: ProductSort
  /** One-based page (`page`), as people read it. */
  readonly page: number
}

/** Filters with nothing selected. */
export const defaultFilters: CatalogFilters = {
  name: '',
  categoryId: null,
  price: [0, PRICE_CEILING],
  sort: DEFAULT_SORT,
  page: 1,
}

/**
 * Changes of the filters, in the dotted notation used across the app. Every change but `page.set` goes back to the
 * first page, because the old page may not exist in the new results.
 */
export type CatalogAction =
  | { readonly type: 'name.set'; readonly name: string }
  | { readonly type: 'category.set'; readonly categoryId: number | null }
  | { readonly type: 'price.set'; readonly price: readonly [number, number] }
  | { readonly type: 'sort.set'; readonly sort: ProductSort }
  | { readonly type: 'page.set'; readonly page: number }
  | { readonly type: 'filters.reset' }

/**
 * Applies a change to the filters.
 *
 * @param state current filters.
 * @param action change to apply.
 * @returns the new filters.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
export function catalogReducer(state: CatalogFilters, action: CatalogAction): CatalogFilters {
  switch (action.type) {
    case 'name.set':
      return { ...state, name: action.name.trim(), page: 1 }
    case 'category.set':
      return { ...state, categoryId: action.categoryId, page: 1 }
    case 'price.set':
      return { ...state, price: action.price, page: 1 }
    case 'sort.set':
      return { ...state, sort: action.sort, page: 1 }
    case 'page.set':
      return { ...state, page: action.page }
    case 'filters.reset':
      return { ...defaultFilters, sort: state.sort }
  }
}

/**
 * Reads a non-negative integer query parameter.
 *
 * @param value raw value.
 * @param fallback value used when it is missing or invalid.
 * @returns the number.
 */
const readNumber = (value: string | null, fallback: number): number => {
  const number = value === null ? Number.NaN : Number(value)
  return Number.isInteger(number) && number >= 0 ? number : fallback
}

/**
 * Reads the filters from the URL, ignoring invalid values instead of failing.
 *
 * @param params query string of the catalog URL.
 * @returns the filters.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
export function parseFilters(params: URLSearchParams): CatalogFilters {
  const sort = params.get('sort')
  const min = Math.min(readNumber(params.get('min'), 0), PRICE_CEILING)
  const max = Math.min(readNumber(params.get('max'), PRICE_CEILING), PRICE_CEILING)
  const category = readNumber(params.get('category'), 0)
  return {
    name: params.get('q')?.trim() ?? '',
    categoryId: category > 0 ? category : null,
    price: min <= max ? [min, max] : [max, min],
    sort: SORT_OPTIONS.some((option) => option.value === sort) ? (sort as ProductSort) : DEFAULT_SORT,
    page: Math.max(readNumber(params.get('page'), 1), 1),
  }
}

/**
 * Writes the filters to a query string, leaving out default values so URLs stay short.
 *
 * @param filters filters to write.
 * @returns the query parameters.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
export function toSearchParams(filters: CatalogFilters): URLSearchParams {
  const params = new URLSearchParams()
  if (filters.name) params.set('q', filters.name)
  if (filters.categoryId !== null) params.set('category', String(filters.categoryId))
  if (filters.price[0] > 0) params.set('min', String(filters.price[0]))
  if (filters.price[1] < PRICE_CEILING) params.set('max', String(filters.price[1]))
  if (filters.sort !== DEFAULT_SORT) params.set('sort', filters.sort)
  if (filters.page > 1) params.set('page', String(filters.page))
  return params
}

/**
 * Turns the screen filters into the backend query.
 *
 * @param filters screen filters.
 * @returns the search request.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
export function toSearchRequest(filters: CatalogFilters): ProductSearchRequest {
  return {
    name: filters.name || undefined,
    categoryId: filters.categoryId ?? undefined,
    minPrice: filters.price[0] > 0 ? filters.price[0] : undefined,
    maxPrice: filters.price[1] < PRICE_CEILING ? filters.price[1] : undefined,
    page: filters.page - 1,
    size: PAGE_SIZE,
    sort: filters.sort,
  }
}

/**
 * Tells whether any filter (other than the sort) is applied.
 *
 * @param filters filters to check.
 * @returns `true` when the results are narrowed.
 */
export const hasActiveFilters = (filters: CatalogFilters): boolean =>
  filters.name !== '' || filters.categoryId !== null || filters.price[0] > 0 || filters.price[1] < PRICE_CEILING
