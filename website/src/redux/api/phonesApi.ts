import { API_ENDPOINTS, baseApi } from '@/redux/api/baseApi';
import type {
  ApiResponse,
  BrandSummary,
  HealthPayload,
  PaginatedResponse,
  PhoneDetail,
  PhonesQueryParams,
  PhoneSummary,
} from '@/redux/types';

function buildPhonesQueryParams(
  params: PhonesQueryParams | void
): Record<string, string | number | boolean> {
  if (!params) {
    return {};
  }

  const query: Record<string, string | number | boolean> = {};

  if (params.search && params.search.trim().length > 0) {
    query.search = params.search.trim();
  }
  if (params.brand && params.brand.trim().length > 0) {
    query.brand = params.brand.trim();
  }
  if (params.featured !== undefined) {
    query.featured = params.featured ? 1 : 0;
  }
  if (params.collection) {
    query.collection = params.collection;
  }
  if (params.sort) {
    query.sort = params.sort;
  }
  if (params.page !== undefined) {
    query.page = params.page;
  }
  if (params.perPage !== undefined) {
    query.per_page = params.perPage;
  }

  return query;
}

export const phonesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getHealth: builder.query<HealthPayload, void>({
      query: () => ({
        url: API_ENDPOINTS.HEALTH,
        method: 'GET',
      }),
      transformResponse: (response: ApiResponse<HealthPayload>) => response.data,
      providesTags: ['Health'],
    }),

    getPhones: builder.query<PaginatedResponse<PhoneSummary>, PhonesQueryParams | void>({
      query: (params) => ({
        url: API_ENDPOINTS.PHONES,
        method: 'GET',
        params: buildPhonesQueryParams(params),
      }),
      keepUnusedDataFor: 300,
      transformResponse: (response: ApiResponse<PaginatedResponse<PhoneSummary>>) => response.data,
      providesTags: (result) =>
        result
          ? [
              ...result.items.map((phone) => ({ type: 'Phones' as const, id: phone.id })),
              { type: 'Phones', id: 'LIST' },
            ]
          : [{ type: 'Phones', id: 'LIST' }],
    }),

    getPhoneBySlug: builder.query<PhoneDetail, string>({
      query: (slug) => ({
        url: API_ENDPOINTS.PHONE_DETAIL(slug),
        method: 'GET',
      }),
      keepUnusedDataFor: 300,
      transformResponse: (response: ApiResponse<PhoneDetail>) => response.data,
      providesTags: (_result, _error, slug) => [{ type: 'PhoneDetail', id: slug }],
    }),

    getBrands: builder.query<BrandSummary[], void>({
      query: () => ({
        url: API_ENDPOINTS.BRANDS,
        method: 'GET',
      }),
      keepUnusedDataFor: 300,
      transformResponse: (response: ApiResponse<BrandSummary[]>) => response.data,
      providesTags: ['Brands'],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetHealthQuery,
  useGetPhonesQuery,
  useGetPhoneBySlugQuery,
  useGetBrandsQuery,
} = phonesApi;
