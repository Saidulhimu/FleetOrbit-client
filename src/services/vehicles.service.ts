import { apiRequest } from '@/lib/api-client';
import type { VehicleRecord } from '@/types/domain';

export const vehiclesService = {
  list: () => apiRequest<VehicleRecord[]>('/vehicles'),

  updateState: (
    vehicleId: string,
    payload: { state: 'ACTIVE' | 'IN_MAINTENANCE'; reason: string },
  ) =>
    apiRequest<VehicleRecord>(`/vehicles/${vehicleId}/state`, {
      method: 'PATCH',
      body: payload,
    }),
};
