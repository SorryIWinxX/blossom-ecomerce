import { describe, expect, it } from 'vitest'
import { product } from '@/test/fixtures'
import { categorySchema, productSchema, toProductForm, toProductRequest } from '@/validations/admin'

const valid = { name: ' Orchid ', description: '', price: '24.90', stock: '5', imageUrl: '', categoryId: '3' }

/** Error messages of a product form. */
const errorsOf = (values: Partial<typeof valid>): string[] =>
  productSchema.safeParse({ ...valid, ...values }).error?.issues.map((issue) => issue.message) ?? []

describe('admin validations', () => {
  it('accepts a valid product and builds the request', () => {
    const form = productSchema.parse(valid)

    expect(toProductRequest(form)).toEqual({
      name: 'Orchid',
      description: null,
      price: 24.9,
      stock: 5,
      imageUrl: null,
      categoryId: 3,
    })
  })

  it('rejects invalid prices, stock, links and missing fields', () => {
    expect(errorsOf({ name: '  ' })).toEqual(['Name is required'])
    expect(errorsOf({ price: '0' })).toEqual(['Price must be greater than 0'])
    expect(errorsOf({ price: '9.999' })).toEqual(['Use a number with up to 2 decimals, like 24.90'])
    expect(errorsOf({ price: '' })).toContain('Price is required')
    expect(errorsOf({ stock: '-1' })).toEqual(['Stock must be a whole number of 0 or more'])
    expect(errorsOf({ stock: '1.5' })).toEqual(['Stock must be a whole number of 0 or more'])
    expect(errorsOf({ imageUrl: 'ftp://x' })).toEqual(['Use a link that starts with http:// or https://'])
    expect(errorsOf({ categoryId: '' })).toEqual(['Choose a category'])
  })

  it('fills the form from an existing product', () => {
    expect(toProductForm(product(4, 'Tulips', { price: 30, imageUrl: null }))).toEqual({
      name: 'Tulips',
      description: 'Tulips description',
      price: '30.00',
      stock: '30',
      imageUrl: '',
      categoryId: '1',
    })
    expect(toProductForm().name).toBe('')
  })

  it('requires category names that fit the column', () => {
    expect(categorySchema.parse({ name: ' Orchids ' })).toEqual({ name: 'Orchids' })
    expect(categorySchema.safeParse({ name: 'x'.repeat(81) }).success).toBe(false)
  })
})
