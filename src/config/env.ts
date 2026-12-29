/**
 * Single source of truth for all public client environment configuration.
 * Keep ALL `process.env.*` reads isolated in this file so components never
 * depend directly on runtime environment variables.
 */
export const publicEnv = {
  appUrl: process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000',
  apiBaseUrl: process.env.NEXT_PUBLIC_API_BASE_URL ?? '/api/v1',
  currency: 'BDT' as const,
  mapTileUrl:
    process.env.NEXT_PUBLIC_MAP_TILE_URL ?? 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
  mapAttribution:
    process.env.NEXT_PUBLIC_MAP_ATTRIBUTION ?? '&copy; OpenStreetMap contributors',
  googleClientId: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? '',
  isProduction: process.env.NODE_ENV === 'production',
  showLocalDemo: process.env.NODE_ENV !== 'production',
} as const;
