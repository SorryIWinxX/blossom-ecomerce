import { z } from 'zod'
import type { CategoryRequest, ProductRequest } from '@/payloads/requests/product'
import type { ProductResponse } from '@/payloads/responses/product'

/**
 * Limits shared with the backend validators and the database columns.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
export const CATALOG_LIMITS = {
  productNameMax: 120,
  descriptionMax: 1000,
  imageUrlMax: 500,
  categoryNameMax: 80,
  priceLimit: 10_000_000_000,
  stockMax: 2_147_483_647,
} as const

/**
 * Fields of the product form. Numbers are kept as the typed text, so the user sees exactly what they wrote while
 * the rules check it; {@link toProductRequest} converts them once valid.
 */
export const productSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Name is required')
    .max(CATALOG_LIMITS.productNameMax, `Name can have at most ${String(CATALOG_LIMITS.productNameMax)} characters`),
  description: z
    .string()
    .trim()
    .max(
      CATALOG_LIMITS.descriptionMax,
      `Description can have at most ${String(CATALOG_LIMITS.descriptionMax)} characters`,
    ),
  price: z
    .string()
    .trim()
    .min(1, 'Price is required')
    .regex(/^\d+(\.\d{1,2})?$/, 'Use a number with up to 2 decimals, like 24.90')
    .refine((price) => Number(price) > 0, 'Price must be greater than 0')
    .refine((price) => Number(price) < CATALOG_LIMITS.priceLimit, 'Price is too high'),
  stock: z
    .string()
    .trim()
    .min(1, 'Stock is required')
    .regex(/^\d+$/, 'Stock must be a whole number of 0 or more')
    .refine((stock) => Number(stock) <= CATALOG_LIMITS.stockMax, 'Stock is too high'),
  imageUrl: z
    .string()
    .trim()
    .max(CATALOG_LIMITS.imageUrlMax, `Image URL can have at most ${String(CATALOG_LIMITS.imageUrlMax)} characters`)
    .refine((url) => url === '' || /^https?:\/\/\S+$/i.test(url), 'Use a link that starts with http:// or https://'),
  categoryId: z.string().min(1, 'Choose a category'),
})

/** Values of the product form. */
export type ProductForm = z.infer<typeof productSchema>

/**
 * Fills the product form: empty for a new product, or with the current data of the one being edited.
 *
 * @param product product being edited, if any.
 * @returns the form values.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
export function toProductForm(product?: ProductResponse): ProductForm {
  return {
    name: product?.name ?? '',
    description: product?.description ?? '',
    price: product ? product.price.toFixed(2) : '',
    stock: product ? String(product.stock) : '',
    imageUrl: product?.imageUrl ?? '',
    categoryId: product ? String(product.category.id) : '',
  }
}

/**
 * Turns valid form values into the request body, sending empty optional fields as `null`.
 *
 * @param form validated form values.
 * @returns the product request.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
export function toProductRequest(form: ProductForm): ProductRequest {
  return {
    name: form.name,
    description: form.description || null,
    price: Number(form.price),
    stock: Number(form.stock),
    imageUrl: form.imageUrl || null,
    categoryId: Number(form.categoryId),
  }
}

/** Fields of the category form. */
export const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Name is required')
    .max(
      CATALOG_LIMITS.categoryNameMax,
      `Name can have at most ${String(CATALOG_LIMITS.categoryNameMax)} characters`,
    ),
}) satisfies z.ZodType<CategoryRequest>

/** Values of the category form. */
export type CategoryForm = z.infer<typeof categorySchema>
