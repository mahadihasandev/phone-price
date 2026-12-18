import { API_ENDPOINTS } from '@/constants/api';
import {
  CATALOG_STALE_AFTER_MS,
  DEFAULT_PHONES_QUERY,
  isDefaultPhonesQuery,
  loadCatalogSnapshot,
  saveBrandsSnapshot,
  saveDefaultPhonesSnapshot,
} from '@/features/phones/catalogCache';
import type {
  BrandSummary,
  PhoneDetail,
  PhonesQueryParams,
  PhoneSummary,
} from '@/features/phones/types';
import { baseApi } from '@/services/api/baseApi';
import type { AppDispatch } from '@/store';
import type { ApiResponse, PaginatedResponse } from '@/types/api';

function buildPhonesQueryParams(params: PhonesQueryParams | void): Record<string, string | number | boolean> {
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
    getPhones: builder.query<PaginatedResponse<PhoneSummary>, PhonesQueryParams | void>({
      query: (params) => ({
        url: API_ENDPOINTS.PHONES,
        method: 'GET',
        params: buildPhonesQueryParams(params),
      }),
      keepUnusedDataFor: 600,
      transformResponse: (response: ApiResponse<PaginatedResponse<PhoneSummary>>) => response.data,
      async onQueryStarted(arg, { queryFulfilled }) {
        if (!isDefaultPhonesQuery(arg)) {
          return;
        }
        try {
          const { data } = await queryFulfilled;
          saveDefaultPhonesSnapshot(data);
        } catch {
          // Ignore network errors here; RTK Query error state handles UI feedback.
        }
      },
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
      keepUnusedDataFor: 600,
      transformResponse: (response: ApiResponse<PhoneDetail>) => response.data,
      providesTags: (_result, _error, slug) => [{ type: 'PhoneDetail', id: slug }],
    }),

    getBrands: builder.query<BrandSummary[], void>({
      query: () => ({
        url: API_ENDPOINTS.BRANDS,
        method: 'GET',
      }),
      keepUnusedDataFor: 600,
      transformResponse: (response: ApiResponse<BrandSummary[]>) => response.data,
      async onQueryStarted(_arg, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          saveBrandsSnapshot(data);
        } catch {
          // Ignore network errors here; RTK Query error state handles UI feedback.
        }
      },
      providesTags: ['Brands'],
    }),
  }),
  overrideExisting: false,
});

let hasBootstrappedCatalog = false;

/**
 * Hydrates cached brands and phone listings immediately from disk on launch,
 * then kicks off a parallel background refresh when no fresh snapshot exists.
 */
export function bootstrapPhoneCatalog(dispatch: AppDispatch): void {
  if (hasBootstrappedCatalog) {
    return;
  }
  hasBootstrappedCatalog = true;

  const snapshot = loadCatalogSnapshot();

  if (snapshot?.brands?.length) {
    dispatch(phonesApi.util.upsertQueryData('getBrands', undefined, snapshot.brands));
  }

  if (snapshot?.phones?.items?.length) {
    dispatch(phonesApi.util.upsertQueryData('getPhones', DEFAULT_PHONES_QUERY, snapshot.phones));
  }

  const isSnapshotFresh =
    snapshot !== null &&
    Boolean(snapshot.brands?.length) &&
    Boolean(snapshot.phones?.items?.length) &&
    Date.now() - snapshot.savedAt < CATALOG_STALE_AFTER_MS;

  if (!isSnapshotFresh) {
    dispatch(phonesApi.util.prefetch('getBrands', undefined, { force: true }));
    dispatch(phonesApi.util.prefetch('getPhones', DEFAULT_PHONES_QUERY, { force: true }));
  }
}

export { DEFAULT_PHONES_QUERY };

export const {
  useGetPhonesQuery,
  useGetPhoneBySlugQuery,
  useGetBrandsQuery,
} = phonesApi;
