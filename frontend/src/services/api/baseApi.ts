import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react';

import { API_TAG_TYPES } from '@/constants/api';
import { API_TIMEOUT_MS, BASE_URL } from '@/constants/url';
import { resetSession, type AppState } from '@/store/slices/appSlice';

interface StateWithApp {
  app?: AppState;
}

const rawBaseQuery = fetchBaseQuery({
  baseUrl: BASE_URL,
  timeout: API_TIMEOUT_MS,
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

/**
 * Central baseQuery wrapper for cross-cutting concerns (e.g. 401 session cleanup, token refresh).
 */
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
 * Central RTK Query API slice.
 * Domain/feature endpoints should be injected via `baseApi.injectEndpoints(...)`.
 */
export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithInterceptor,
  tagTypes: API_TAG_TYPES,
  endpoints: () => ({}),
});
