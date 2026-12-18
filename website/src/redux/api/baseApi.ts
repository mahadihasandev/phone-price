import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react';

import { resetSession, type AppState } from '@/redux/slices/appSlice';

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, '') || 'http://127.0.0.1:8000/api';

export const API_TIMEOUT_MS = 15_000;

export const API_TAG_TYPES = ['Health', 'Phones', 'PhoneDetail', 'Brands'] as const;

export const API_ENDPOINTS = {
  HEALTH: '/v1/health',
  PHONES: '/v1/phones',
  PHONE_DETAIL: (slug: string) => `/v1/phones/${encodeURIComponent(slug)}`,
  BRANDS: '/v1/brands',
} as const;

interface StateWithApp {
  app?: AppState;
}

const rawBaseQuery = fetchBaseQuery({
  baseUrl: API_BASE_URL,
  timeout: API_TIMEOUT_MS,
  cache: 'no-cache',
  prepareHeaders: (headers, { getState }) => {
    const state = getState() as StateWithApp;
    const token = state.app?.accessToken;

    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }

    if (!headers.has('Accept')) {
      headers.set('Accept', 'application/json');
    }

    return headers;
  },
});

const baseQueryWithInterceptor: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  const result = await rawBaseQuery(args, api, extraOptions);

  if (result.error && result.error.status === 401) {
    api.dispatch(resetSession());
  }

  return result;
};

/**
 * Central RTK Query API slice for the Next.js website.
 */
export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithInterceptor,
  tagTypes: API_TAG_TYPES,
  endpoints: () => ({}),
});
