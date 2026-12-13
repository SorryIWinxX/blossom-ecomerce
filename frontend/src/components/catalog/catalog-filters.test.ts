import { describe, expect, it } from 'vitest'
import {
  catalogReducer,
  defaultFilters,
  hasActiveFilters,
  parseFilters,
  toSearchParams,
  toSearchRequest,
} from '@/components/catalog/catalog-filters'

describe('catalog filters', () => {
  it('round-trips through the URL and leaves defaults out', () => {
    const filters = parseFilters(new URLSearchParams('q=rose&category=2&min=10&max=60&sort=price,desc&page=2'))

    expect(filters).toEqual({ name: 'rose', categoryId: 2, price: [10, 60], sort: 'price,desc', page: 2 })
    expect(toSearchParams(filters).toString()).toBe('q=rose&category=2&min=10&max=60&sort=price%2Cdesc&page=2')
    expect(toSearchParams(defaultFilters).toString()).toBe('')
  })

  it('ignores invalid values in the URL', () => {
    expect(parseFilters(new URLSearchParams('category=abc&min=-3&max=500&sort=stock,asc&page=0'))).toEqual(
      defaultFilters,
    )
    expect(parseFilters(new URLSearchParams('min=80&max=20')).price).toEqual([20, 80])
  })

  it('goes back to the first page when a filter changes, but not when paging', () => {
    const onPage3 = { ...defaultFilters, page: 3 }

    expect(catalogReducer(onPage3, { type: 'name.set', name: '  tulip ' })).toMatchObject({ name: 'tulip', page: 1 })
    expect(catalogReducer(onPage3, { type: 'category.set', categoryId: 4 }).page).toBe(1)
    expect(catalogReducer(onPage3, { type: 'price.set', price: [5, 40] }).page).toBe(1)
    expect(catalogReducer(onPage3, { type: 'sort.set', sort: 'price,asc' }).page).toBe(1)
    expect(catalogReducer(onPage3, { type: 'page.set', page: 2 }).page).toBe(2)
  })

  it('resets the filters but keeps the sort', () => {
    const filtered = { name: 'rose', categoryId: 1, price: [10, 20] as const, sort: 'price,asc' as const, page: 2 }

    expect(hasActiveFilters(filtered)).toBe(true)
    expect(catalogReducer(filtered, { type: 'filters.reset' })).toEqual({ ...defaultFilters, sort: 'price,asc' })
    expect(hasActiveFilters(defaultFilters)).toBe(false)
  })

  it('builds the backend query, with zero-based pages and open bounds left out', () => {
    expect(toSearchRequest({ ...defaultFilters, name: 'rose', page: 2 })).toEqual({
      name: 'rose',
      categoryId: undefined,
      minPrice: undefined,
      maxPrice: undefined,
      page: 1,
      size: 12,
      sort: 'name,asc',
    })
    expect(toSearchRequest({ ...defaultFilters, categoryId: 3, price: [10, 50] })).toMatchObject({
      categoryId: 3,
      minPrice: 10,
      maxPrice: 50,
    })
  })
})
