import { ApiClientError } from './api-client';

/**
 * Extracts a safe, user-facing message from any thrown value.
 * Eliminates repeated `error instanceof Error ? error.message : '...'` checks.
 */
export function getErrorMessage(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (error instanceof ApiClientError && error.message.trim().length > 0) {
    return error.message;
  }
  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }
  return fallback;
}

/**
 * Extracts the structured backend error code when available.
 */
export function getErrorCode(error: unknown): string | null {
  if (error instanceof ApiClientError) {
    return error.code;
  }
  return null;
}
