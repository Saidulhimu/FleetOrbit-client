'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Card } from '@/components/ui/primitives';
import { OrbitRing } from '@/components/ui/orbit-ring';
import { ErrorState, PageSkeleton } from '@/components/ui/states';
import { StatusBadge } from '@/components/ui/status-badge';
import { PageHeader } from '@/components/ui/telemetry';
import { apiRequest } from '@/lib/api-client';
import type { TripRecord } from '@/types/domain';

export function TripDetailView({ tripId, backHref }: { tripId: string; backHref: string }) {
  const query = useQuery({
    queryKey: ['trip', tripId],
    queryFn: () => apiRequest<TripRecord>(`/trips/${tripId}`),
  });

  if (query.isLoading) return <PageSkeleton />;
  if (query.isError) return <ErrorState message={query.error.message} onRetry={() => void query.refetch()} />;

  const trip = query.data?.data;
  if (!trip) return null;

  return (
    <div className="space-y-6">
      <PageHeader
        title={trip.code}
        description={`${trip.vehicle ? `${trip.vehicle.name} (${trip.vehicle.regNo})` : 'No vehicle'} · ${trip.driver?.user.name ?? 'No driver'}`}
        actions={
          <div className="flex items-center gap-2">
            <StatusBadge status={trip.status} />
            <Link href={backHref} className="rounded-md border border-border-subtle bg-surface px-3 py-2 text-xs font-medium hover:bg-slate-50">
              Back
            </Link>
          </div>
        }
      />

      {trip.vehicle && trip.loadSummary && (
        <Card>
          <h2 className="mb-3 font-display text-base font-semibold text-orbit-navy">Capacity Utilization</h2>
          <OrbitRing
            currentWeightG={trip.loadSummary.totalWeightG}
            maxWeightG={trip.vehicle.maxWeightG}
            currentVolumeMl={trip.loadSummary.totalVolumeMl}
            maxVolumeMl={trip.vehicle.maxVolumeMl}
          />
        </Card>
      )}

      <Card>
        <h2 className="mb-4 font-display text-base font-semibold text-orbit-navy">Ordered Stops</h2>
        <div className="space-y-2">
          {(trip.stops ?? []).map((stop) => (
            <div key={stop.id} className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border-subtle bg-canvas px-4 py-3 text-sm">
              <div>
                <span className="mr-2 font-mono text-xs font-bold text-signal-orange">#{stop.sequence}</span>
                <span className="mr-2 font-semibold">{stop.type}</span>
                <span className="text-muted">{stop.address} ({stop.city})</span>
              </div>
              <StatusBadge status={stop.status} />
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
