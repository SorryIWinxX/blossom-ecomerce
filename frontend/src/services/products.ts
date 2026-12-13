import { api } from '@/services/api'
import type { CategoryRequest, ProductRequest } from '@/payloads/requests/product'
import type { ProductSearchRequest } from '@/payloads/requests/product-search'
import type { PageResponse } from '@/payloads/responses/page'
import type { CategoryResponse, ProductResponse } from '@/payloads/responses/product'

/**
 * Builds the query string of a catalog search with the backend's parameter names, leaving out empty filters.
 *
 * @param request search criteria.
 * @returns the query parameters.
 */
const searchParams = (request: ProductSearchRequest): Record<string, string> => {
  const params: Record<string, string> = {
    page: String(request.page),
    size: String(request.size),
    sort: request.sort,
  }
  if (request.name) params.name = request.name
  if (request.categoryId !== undefined) params['category-id'] = String(request.categoryId)
  if (request.minPrice !== undefined) params['min-price'] = String(request.minPrice)
  if (request.maxPrice !== undefined) params['max-price'] = String(request.maxPrice)
  return params
}

/**
 * Catalog endpoints of the backend. Product and category changes made by administrators invalidate the cached
 * searches, details and categories, so every screen shows fresh data afterwards. Category changes also refresh the
 * products, which carry their category name.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
export const productsApi = api.injectEndpoints({
  endpoints: (build) => ({
    searchProducts: build.query<PageResponse<ProductResponse>, ProductSearchRequest>({
      query: (request) => ({ url: '/products', params: searchParams(request) }),
      providesTags: ['Product'],
    }),
    getProduct: build.query<ProductResponse, number>({
      query: (productId) => `/products/${String(productId)}`,
      providesTags: (_result, _error, productId) => [{ type: 'Product', id: productId }],
    }),
    getCategories: build.query<CategoryResponse[], void>({
      query: () => '/categories',
      providesTags: ['Category'],
    }),
    createProduct: build.mutation<ProductResponse, ProductRequest>({
      query: (body) => ({ url: '/products', method: 'POST', body }),
      invalidatesTags: ['Product'],
    }),
    updateProduct: build.mutation<ProductResponse, { readonly id: number; readonly body: ProductRequest }>({
      query: ({ id, body }) => ({ url: `/products/${String(id)}`, method: 'PUT', body }),
      invalidatesTags: ['Product'],
    }),
    deleteProduct: build.mutation<void, number>({
      query: (productId) => ({ url: `/products/${String(productId)}`, method: 'DELETE' }),
      invalidatesTags: ['Product'],
    }),
    createCategory: build.mutation<CategoryResponse, CategoryRequest>({
      query: (body) => ({ url: '/categories', method: 'POST', body }),
      invalidatesTags: ['Category'],
    }),
    updateCategory: build.mutation<CategoryResponse, { readonly id: number; readonly body: CategoryRequest }>({
      query: ({ id, body }) => ({ url: `/categories/${String(id)}`, method: 'PUT', body }),
      invalidatesTags: ['Category', 'Product'],
    }),
    deleteCategory: build.mutation<void, number>({
      query: (categoryId) => ({ url: `/categories/${String(categoryId)}`, method: 'DELETE' }),
      invalidatesTags: ['Category'],
    }),
  }),
})

export const {
  useSearchProductsQuery,
  useGetProductQuery,
  useGetCategoriesQuery,
  useCreateProductMutation,
  useUpdateProductMutation,
  useDeleteProductMutation,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,
} = productsApi
