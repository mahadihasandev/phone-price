import { File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';

import type { BrandSummary, PhonesQueryParams, PhoneSummary } from '@/features/phones/types';
import type { PaginatedResponse } from '@/types/api';

const SNAPSHOT_FILE_NAME = 'phone-price-catalog-v2.json';
const WEB_STORAGE_KEY = 'phone_price_catalog_snapshot_v1';

/**
 * Shared default phone listing query used across Home and RAM tabs so they share
 * a single cached RTK Query entry and zero redundant fetches happen on tab switch.
 */
export const DEFAULT_PHONES_QUERY: PhonesQueryParams = {
  sort: 'price_asc',
  perPage: 50,
};

/**
 * Duration after which a restored local snapshot refreshes silently in the background.
 */
export const CATALOG_STALE_AFTER_MS = 60_000;

export interface CatalogSnapshot {
  brands?: BrandSummary[];
  phones?: PaginatedResponse<PhoneSummary>;
  savedAt: number;
}

let memorySnapshot: CatalogSnapshot | null = null;

function isValidSnapshot(value: unknown): value is CatalogSnapshot {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const candidate = value as Partial<CatalogSnapshot>;
  return typeof candidate.savedAt === 'number';
}

function getNativeCacheFile(): File | null {
  if (Platform.OS === 'web') {
    return null;
  }

  return new File(Paths.cache, SNAPSHOT_FILE_NAME);
}

/**
 * Synchronously reads the last persisted phone & brand catalog snapshot from local cache.
 */
export function loadCatalogSnapshot(): CatalogSnapshot | null {
  if (memorySnapshot) {
    return memorySnapshot;
  }

  try {
    let raw: string | null = null;

    if (Platform.OS === 'web') {
      raw = typeof globalThis.localStorage !== 'undefined'
        ? globalThis.localStorage.getItem(WEB_STORAGE_KEY)
        : null;
    } else {
      const cacheFile = getNativeCacheFile();
      if (cacheFile && cacheFile.exists) {
        raw = cacheFile.textSync();
      }
    }

    if (!raw) {
      return null;
    }

    const parsed: unknown = JSON.parse(raw);
    if (isValidSnapshot(parsed)) {
      memorySnapshot = parsed;
      return parsed;
    }
  } catch {
    // Ignore corrupt or unavailable local cache gracefully.
  }

  return null;
}

function writeSnapshot(next: CatalogSnapshot): void {
  memorySnapshot = next;

  try {
    const serialized = JSON.stringify(next);

    if (Platform.OS === 'web') {
      if (typeof globalThis.localStorage !== 'undefined') {
        globalThis.localStorage.setItem(WEB_STORAGE_KEY, serialized);
      }
      return;
    }

    const cacheFile = getNativeCacheFile();
    if (!cacheFile) {
      return;
    }

    if (!cacheFile.exists) {
      cacheFile.create({ intermediates: true, overwrite: true });
    }
    cacheFile.writeSync(serialized);
  } catch {
    // Cache persistence failures should never interrupt app usage.
  }
}

/**
 * Persists the latest brands catalog snapshot to disk cache for instant cold opens.
 */
export function saveBrandsSnapshot(brands: BrandSummary[]): void {
  if (brands.length === 0) {
    return;
  }

  const existing = loadCatalogSnapshot();
  writeSnapshot({
    ...existing,
    brands,
    savedAt: Date.now(),
  });
}

/**
 * Persists the default unfiltered phones catalog snapshot to disk cache for instant cold opens.
 */
export function saveDefaultPhonesSnapshot(phones: PaginatedResponse<PhoneSummary>): void {
  if (phones.items.length === 0) {
    return;
  }

  const existing = loadCatalogSnapshot();
  writeSnapshot({
    ...existing,
    phones,
    savedAt: Date.now(),
  });
}

/**
 * Matches only the default unfiltered catalog listing query (`sort: 'price_asc', perPage: 50`).
 */
export function isDefaultPhonesQuery(params: PhonesQueryParams | void): boolean {
  if (!params) {
    return false;
  }

  return (
    !params.search &&
    !params.brand &&
    !params.collection &&
    params.featured === undefined &&
    (params.page === undefined || params.page === 1) &&
    params.sort === DEFAULT_PHONES_QUERY.sort &&
    params.perPage === DEFAULT_PHONES_QUERY.perPage
  );
}
