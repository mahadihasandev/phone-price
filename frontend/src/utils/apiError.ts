import type { SerializedError } from '@reduxjs/toolkit';
import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';

import type { ApiErrorPayload } from '@/types/api';

function isFetchBaseQueryError(error: unknown): error is FetchBaseQueryError {
  return typeof error === 'object' && error !== null && 'status' in error;
}

function isSerializedError(error: unknown): error is SerializedError {
  return typeof error === 'object' && error !== null && 'message' in error;
}

/**
 * Extracts a human-readable message from RTK Query FetchBaseQueryError or SerializedError.
 */
export function getApiErrorMessage(
  error: unknown,
  fallback = 'Something went wrong. Please try again.'
): string {
  if (!error) return fallback;

  if (isFetchBaseQueryError(error)) {
    if ('error' in error && typeof error.error === 'string') {
      return error.error;
    }

    if (typeof error.data === 'string' && error.data.trim().length > 0) {
      return error.data;
    }

    if (typeof error.data === 'object' && error.data !== null) {
      const payload = error.data as ApiErrorPayload;
      if (typeof payload.message === 'string' && payload.message.trim().length > 0) {
        return payload.message;
      }
      if (typeof payload.error === 'string' && payload.error.trim().length > 0) {
        return payload.error;
      }
    }

    return `Request failed (${String(error.status)})`;
  }

  if (isSerializedError(error) && error.message) {
    return error.message;
  }

  return fallback;
}
