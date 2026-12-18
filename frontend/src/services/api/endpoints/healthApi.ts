import { API_ENDPOINTS } from '@/constants/api';
import { baseApi } from '@/services/api/baseApi';

export interface HealthCheckResponse {
  status: string;
  timestamp?: string;
}

export const healthApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getHealth: builder.query<HealthCheckResponse, void>({
      query: () => ({
        url: API_ENDPOINTS.HEALTH,
        method: 'GET',
      }),
      providesTags: ['Health'],
    }),
  }),
  overrideExisting: false,
});

export const { useGetHealthQuery, useLazyGetHealthQuery } = healthApi;
