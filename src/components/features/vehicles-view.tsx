'use client';

import Link from 'next/link';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Button, Card } from '@/components/ui/primitives';
import { EmptyState, ErrorState, PageSkeleton } from '@/components/ui/states';
import { StatusBadge } from '@/components/ui/status-badge';
import { PageHeader } from '@/components/ui/telemetry';
import { useToast } from '@/components/ui/toast';
import { getErrorMessage } from '@/lib/errors';
import { formatVolumeFromMl, formatWeightFromGrams } from '@/lib/format';
import { queryKeys } from '@/lib/query-keys';
import { vehiclesService } from '@/services';
import type { VehicleRecord } from '@/types/domain';

export function VehiclesListView({
  canManage = false,
  newHref,
  detailBasePath,
}: {
  canManage?: boolean;
  newHref?: string;
  detailBasePath?: string;
}) {
  const queryClient = useQueryClient();
  const { pushToast } = useToast();

  const query = useQuery({
    queryKey: queryKeys.vehicles.all,
    queryFn: () => vehiclesService.list(),
  });

  async function toggleState(vehicle: VehicleRecord, nextState: 'ACTIVE' | 'IN_MAINTENANCE') {
    try {
      await vehiclesService.updateState(vehicle.id, {
        state: nextState,
        reason:
          nextState === 'IN_MAINTENANCE'
            ? 'Locked for maintenance check'
            : 'Cleared back to active duty',
      });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.vehicles.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.vehicles.eligibleAll }),
        queryClient.invalidateQueries({ queryKey: queryKeys.maintenance.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.notifications.all }),
      ]);
      pushToast({
        variant: 'success',
        title: `${vehicle.regNo} updated to ${nextState}`,
        description:
          nextState === 'ACTIVE'
            ? 'Dispatchers notified — vehicle is cleared for road trips.'
            : 'Vehicle locked out of dispatch assignments.',
      });
    } catch (error) {
      pushToast({
        variant: 'error',
        title: 'State update failed',
        description: getErrorMessage(error, 'Unable to update vehicle.'),
      });
    }
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Vehicle Registry"
        description="Payload capacity (kg), cargo volume (L), maintenance locks, and active trip status."
        actions={
          canManage && newHref ? (
            <Link href={newHref} className="rounded-md bg-signal-orange px-4 py-2 text-sm font-medium text-white hover:bg-signal-orange-hover">
              Add Vehicle
            </Link>
          ) : undefined
        }
      />

      {query.isLoading && <PageSkeleton />}
      {query.isError && <ErrorState message={query.error.message} onRetry={() => void query.refetch()} />}
      {query.data && query.data.data.length === 0 && (
        <EmptyState title="No vehicles registered" description="Add fleet vehicles to enable dispatch assignments." />
      )}

      {query.data && query.data.data.length > 0 && (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border-subtle bg-canvas text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-3">Vehicle</th>
                <th className="px-4 py-3">Capacity</th>
                <th className="px-4 py-3">Odometer</th>
                <th className="px-4 py-3">State</th>
                {canManage && <th className="px-4 py-3">Quick Lock</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {query.data.data.map((vehicle) => (
                <tr key={vehicle.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    {detailBasePath ? (
                      <Link href={`${detailBasePath}/${vehicle.id}`} className="font-semibold text-orbit-navy hover:underline">
                        {vehicle.name}
                      </Link>
                    ) : (
                      <span className="font-semibold text-orbit-navy">{vehicle.name}</span>
                    )}
                    <div className="font-mono text-xs text-muted">{vehicle.regNo} · {vehicle.type}</div>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs">
                    {formatWeightFromGrams(vehicle.maxWeightG)} / {formatVolumeFromMl(vehicle.maxVolumeMl)}
                    <div className="text-[11px] text-muted">Req: {vehicle.requiredLicence}</div>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs">
                    {vehicle.odometerKm.toLocaleString()} km
                    {vehicle.maintenanceDue && <div className="font-sans text-[11px] font-medium text-status-danger">Service due</div>}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={vehicle.state} />
                    {vehicle.activeTrip && (
                      <div className="mt-1 font-mono text-[11px] text-muted">Trip: {vehicle.activeTrip.code}</div>
                    )}
                  </td>
                  {canManage && (
                    <td className="px-4 py-3">
                      {vehicle.state === 'ACTIVE' ? (
                        <Button size="sm" variant="outline" onClick={() => void toggleState(vehicle, 'IN_MAINTENANCE')}>
                          Lock Maint.
                        </Button>
                      ) : vehicle.state === 'IN_MAINTENANCE' ? (
                        <Button size="sm" variant="secondary" onClick={() => void toggleState(vehicle, 'ACTIVE')}>
                          Release
                        </Button>
                      ) : null}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
