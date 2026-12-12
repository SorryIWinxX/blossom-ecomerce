import { api } from '@/services/api'
import type { LoginRequest, RegisterRequest } from '@/payloads/requests/auth'
import type { AuthResponse, UserResponse } from '@/payloads/responses/auth'

/**
 * Authentication endpoints of the backend.
 *
 * @author Daniel La Rotta
 * @version 2026-12-12
 * @since 1.0.0
 */
export const authApi = api.injectEndpoints({
  endpoints: (build) => ({
    login: build.mutation<AuthResponse, LoginRequest>({
      query: (body) => ({ url: '/auth/login', method: 'POST', body }),
    }),
    register: build.mutation<AuthResponse, RegisterRequest>({
      query: (body) => ({ url: '/auth/register', method: 'POST', body }),
    }),
    getCurrentUser: build.query<UserResponse, void>({
      query: () => '/auth/me',
      providesTags: ['CurrentUser'],
    }),
  }),
})

export const { useLoginMutation, useRegisterMutation, useGetCurrentUserQuery } = authApi
