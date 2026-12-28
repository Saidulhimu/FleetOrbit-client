import { apiRequest } from '@/lib/api-client';
import type { MaintenanceRecord } from '@/types/domain';

export const maintenanceService = {
  list: () => apiRequest<MaintenanceRecord[]>('/maintenance'),

  getById: (id: string) => apiRequest<MaintenanceRecord>(`/maintenance/${id}`),

  create: (payload: {
    vehicleId: string;
    type: 'ROUTINE' | 'REPAIR' | 'INSPECTION' | 'TYRE' | 'ENGINE' | 'ACCIDENT' | 'OTHER';
    description: string;
    lockVehicleNow: boolean;
  }) =>
    apiRequest<MaintenanceRecord>('/maintenance', {
      method: 'POST',
      body: payload,
    }),

  start: (id: string) =>
    apiRequest<MaintenanceRecord>(`/maintenance/${id}/start`, { method: 'POST' }),

  complete: (id: string) =>
    apiRequest<MaintenanceRecord>(`/maintenance/${id}/complete`, { method: 'POST' }),

  releaseVehicle: (
    id: string,
    payload: { releaseNotes: string; nextServiceOdoKm?: number },
  ) =>
    apiRequest<MaintenanceRecord>(`/maintenance/${id}/release-vehicle`, {
      method: 'POST',
      body: payload,
    }),
};
