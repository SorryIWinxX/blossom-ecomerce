import { api } from '@/services/api'
import type { OrderRequest } from '@/payloads/requests/order'
import type { OrderResponse } from '@/payloads/responses/order'

/**
 * Order endpoints of the backend. Placing an order changes the stock, so cached products are refreshed.
 *
 * @author Daniel La Rotta
 * @version 2026-12-13
 * @since 1.0.0
 */
export const ordersApi = api.injectEndpoints({
  endpoints: (build) => ({
    placeOrder: build.mutation<OrderResponse, OrderRequest>({
      query: (body) => ({ url: '/orders', method: 'POST', body }),
      invalidatesTags: ['Product'],
    }),
  }),
})

export const { usePlaceOrderMutation } = ordersApi
