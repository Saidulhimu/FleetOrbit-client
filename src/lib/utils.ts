import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export function formatDateTime(value: string | null | undefined): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-BD', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

export function formatDate(value: string | null | undefined): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-BD', {
    dateStyle: 'medium',
  }).format(date);
}

export function isValidInternalPath(path: string | null | undefined): path is string {
  if (!path) return false;
  return path.startsWith('/') && !path.startsWith('//') && !path.includes(':');
}

const ROLE_ALLOWED_PREFIXES: Record<string, readonly string[]> = {
  ADMIN: ['/admin', '/dispatch', '/fleet', '/driver', '/customer', '/track'],
  DISPATCHER: ['/dispatch'],
  FLEET_MANAGER: ['/fleet'],
  DRIVER: ['/driver'],
  CUSTOMER: ['/customer', '/track'],
};

/**
 * Prevents non-Admin users from being redirected to a forbidden portal path
 * (for example, a stale `?returnTo=/admin/users` left over from a previous session).
 */
export function isAllowedReturnPathForRole(
  path: string | null | undefined,
  role: string,
): path is string {
  if (!isValidInternalPath(path)) return false;
  const prefixes = ROLE_ALLOWED_PREFIXES[role] ?? [];
  return prefixes.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));
}
