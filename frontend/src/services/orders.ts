import { api } from '@/services/api'
import type { OrderHistoryRequest, OrderRequest } from '@/payloads/requests/order'
import type { OrderResponse } from '@/payloads/responses/order'
import type { PageResponse } from '@/payloads/responses/page'

/**
 * Order endpoints of the backend. Placing an order changes the stock and the history, so cached products and
 * orders are refreshed.
 *
 * @author Daniel La Rotta
 * @version 2026-12-13
 * @since 1.0.0
 */
export const ordersApi = api.injectEndpoints({
  endpoints: (build) => ({
    placeOrder: build.mutation<OrderResponse, OrderRequest>({
      query: (body) => ({ url: '/orders', method: 'POST', body }),
      invalidatesTags: ['Product', 'Order'],
    }),
    getMyOrders: build.query<PageResponse<OrderResponse>, OrderHistoryRequest>({
      query: (params) => ({ url: '/orders/me', params }),
      providesTags: ['Order'],
    }),
    getOrder: build.query<OrderResponse, number>({
      query: (id) => `/orders/${String(id)}`,
      providesTags: (_result, _error, id) => [{ type: 'Order', id }],
    }),
  }),
})

export const { usePlaceOrderMutation, useGetMyOrdersQuery, useGetOrderQuery } = ordersApi
