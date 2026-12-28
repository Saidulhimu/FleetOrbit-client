/**
 * Centralized TanStack Query key factory.
 * Keeps cache invalidation consistent across all role portals without typo-prone raw arrays.
 */
export const queryKeys = {
  notifications: {
    all: ['notifications'] as const,
  },
  pricing: {
    public: ['public-pricing'] as const,
    admin: ['pricing'] as const,
  },
  drivers: {
    all: ['drivers'] as const,
    me: ['driver-me'] as const,
    pendingRenewals: ['drivers-pending-renewals'] as const,
    eligible: (requiredLicence = '') => ['eligible-drivers', requiredLicence] as const,
    eligibleAll: ['eligible-drivers'] as const,
  },
  vehicles: {
    all: ['vehicles'] as const,
    eligible: (weightG: number, volumeMl: number) =>
      ['eligible-vehicles', weightG, volumeMl] as const,
    eligibleAll: ['eligible-vehicles'] as const,
  },
  maintenance: {
    all: ['maintenance'] as const,
    detail: (id: string) => ['maintenance', id] as const,
  },
  shipments: {
    all: ['shipments'] as const,
    unassigned: ['unassigned-shipments'] as const,
    detail: (id: string) => ['shipment', id] as const,
  },
  trips: {
    all: ['trips'] as const,
    detail: (id: string) => ['trip', id] as const,
  },
} as const;
