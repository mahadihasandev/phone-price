/**
 * Central RTK Query cache tag types.
 * Add domain tags here as new API endpoint slices are introduced.
 */
export const API_TAG_TYPES = ['Health', 'Phones', 'PhoneDetail', 'Brands'] as const;

export type ApiTagType = (typeof API_TAG_TYPES)[number];

export const API_ENDPOINTS = {
  HEALTH: '/v1/health',
  PHONES: '/v1/phones',
  PHONE_DETAIL: (slug: string): string => `/v1/phones/${encodeURIComponent(slug)}`,
  BRANDS: '/v1/brands',
} as const;
