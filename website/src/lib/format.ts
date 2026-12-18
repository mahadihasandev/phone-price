import type { SerializedError } from '@reduxjs/toolkit';
import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';

export function formatCurrencyPrice(value: string | number, currency = 'BDT'): string {
  const numeric = typeof value === 'string' ? Number.parseFloat(value) : value;
  if (!Number.isFinite(numeric)) {
    return `${currency} 0`;
  }
  return `${currency} ${Math.round(numeric).toLocaleString('en-US')}`;
}

export function calculateDiscountPercent(
  price: string,
  discountPrice: string | null
): number | null {
  if (!discountPrice) {
    return null;
  }
  const official = Number.parseFloat(price);
  const unofficial = Number.parseFloat(discountPrice);
  if (!Number.isFinite(official) || !Number.isFinite(unofficial) || official <= 0 || unofficial >= official) {
    return null;
  }
  return Math.round(((official - unofficial) / official) * 100);
}

export function calculateSavingsAmount(
  officialPrice: string,
  unofficialPrice: string | null
): number | null {
  if (!unofficialPrice) {
    return null;
  }
  const official = Number.parseFloat(officialPrice);
  const unofficial = Number.parseFloat(unofficialPrice);
  if (!Number.isFinite(official) || !Number.isFinite(unofficial) || unofficial >= official) {
    return null;
  }
  return Math.round(official - unofficial);
}

export function parseNumericRam(ram: string | null): number {
  if (!ram) {
    return 0;
  }
  const match = ram.match(/(\d+(?:\.\d+)?)/);
  if (!match) {
    return 0;
  }
  const value = Number.parseFloat(match[1]);
  return Number.isFinite(value) ? value : 0;
}

export function parseMaxCameraMp(camera: string | null | undefined): number {
  if (!camera) {
    return 0;
  }
  const matches = camera.match(/(\d+(?:\.\d+)?)\s*MP/gi);
  if (!matches || matches.length === 0) {
    return 0;
  }

  let highest = 0;
  for (const token of matches) {
    const num = Number.parseFloat(token);
    if (Number.isFinite(num) && num > highest) {
      highest = num;
    }
  }
  return highest;
}

export function parseCameraLensCount(camera: string | null | undefined): number {
  if (!camera || camera.trim().length === 0) {
    return 0;
  }
  return camera.split('+').filter((part) => part.trim().length > 0).length;
}

export function getApiErrorMessage(
  error: FetchBaseQueryError | SerializedError | undefined,
  fallback = 'Could not reach the PhonePrice API server.'
): string {
  if (!error) {
    return fallback;
  }
  if ('status' in error) {
    if (error.data && typeof error.data === 'object' && 'message' in error.data) {
      const message = (error.data as { message?: unknown }).message;
      if (typeof message === 'string' && message.trim().length > 0) {
        return message;
      }
    }
    if (error.status === 'FETCH_ERROR') {
      return 'Unable to connect to the backend API. Make sure the Laravel server is running on port 8000.';
    }
    return fallback;
  }
  return error.message || fallback;
}

export interface SpecEntry {
  label: string;
  value: string;
}

export interface SpecSection {
  title: string;
  entries: SpecEntry[];
  isCameraSensors: boolean;
}

/**
 * Parses Laravel's structured `[SECTION]\nKey: Value` detailed specification format,
 * surfacing `[CAMERA SENSORS]` prominently for the camera sensor showcase panel.
 */
export function parseDetailedSpecification(raw: string): SpecSection[] {
  if (!raw || raw.trim().length === 0) {
    return [];
  }

  const sections: SpecSection[] = [];
  let current: SpecSection | null = null;

  for (const rawLine of raw.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) {
      continue;
    }

    const headerMatch = line.match(/^\[(.+)\]$/);
    if (headerMatch) {
      const title = headerMatch[1].trim();
      current = {
        title,
        entries: [],
        isCameraSensors: title.toUpperCase().includes('CAMERA SENSOR'),
      };
      sections.push(current);
      continue;
    }

    if (!current) {
      current = {
        title: 'Specifications',
        entries: [],
        isCameraSensors: false,
      };
      sections.push(current);
    }

    const colonIndex = line.indexOf(':');
    if (colonIndex > 0 && colonIndex < 40) {
      current.entries.push({
        label: line.slice(0, colonIndex).trim(),
        value: line.slice(colonIndex + 1).trim(),
      });
    } else {
      current.entries.push({
        label: 'Detail',
        value: line,
      });
    }
  }

  return sections.filter((section) => section.entries.length > 0);
}
