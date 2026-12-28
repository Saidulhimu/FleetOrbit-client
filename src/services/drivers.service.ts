import { apiRequest } from '@/lib/api-client';
import type { DriverRecord, LicenceClass } from '@/types/domain';

export interface PendingLicenceRenewal {
  id: string;
  driverId: string;
  submittedAt: string;
  notes: string | null;
  metadata: {
    driverName?: string;
    previousLicenceNo?: string;
    previousLicenceExpiry?: string;
    licenceNo?: string;
    licenceClass?: LicenceClass;
    licenceExpiry?: string;
    proofReference?: string;
  } | null;
}

export interface MyDriverProfile {
  id: string;
  licenceNo: string;
  licenceClass: LicenceClass;
  licenceExpiry: string;
  licenceExpired: boolean;
  dutyState: string;
  pendingRenewal: {
    id: string;
    submittedAt: string;
    metadata?: {
      licenceNo?: string;
      licenceClass?: string;
      licenceExpiry?: string;
      proofReference?: string;
    } | null;
  } | null;
  lastLicenceReview: {
    action: string;
    reason: string | null;
    at: string;
  } | null;
}

export const driversService = {
  list: () => apiRequest<DriverRecord[]>('/drivers'),

  getMine: () => apiRequest<MyDriverProfile>('/drivers/me'),

  listPendingRenewals: () =>
    apiRequest<PendingLicenceRenewal[]>('/drivers/licence-renewals/pending'),

  submitRenewalProof: (payload: {
    licenceNo: string;
    licenceClass: LicenceClass;
    licenceExpiry: string;
    proofReference: string;
    notes?: string;
  }) =>
    apiRequest<{ submitted: boolean; message: string }>('/drivers/me/licence-renewal', {
      method: 'POST',
      body: payload,
    }),

  reviewRenewal: (
    driverId: string,
    payload: {
      decision: 'APPROVE' | 'REJECT';
      reason?: string;
    },
  ) =>
    apiRequest(`/drivers/${driverId}/licence-review`, {
      method: 'POST',
      body: payload,
    }),

  renewDirectly: (
    driverId: string,
    payload: {
      licenceNo: string;
      licenceClass: LicenceClass;
      licenceExpiry: string;
      reason: string;
    },
  ) =>
    apiRequest<DriverRecord>(`/drivers/${driverId}/renew-licence`, {
      method: 'POST',
      body: payload,
    }),
};
