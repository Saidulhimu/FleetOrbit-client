'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Card } from '@/components/ui/primitives';
import { OrbitRing } from '@/components/ui/orbit-ring';
import { EmptyState, ErrorState, PageSkeleton } from '@/components/ui/states';
import { StatusBadge } from '@/components/ui/status-badge';
import { PageHeader } from '@/components/ui/telemetry';
import { apiRequest } from '@/lib/api-client';
import type { TripRecord } from '@/types/domain';

export function TripsListView({
  title,
  description,
  detailBasePath,
}: {
  title: string;
  description: string;
  detailBasePath: string;
}) {
  const query = useQuery({
    queryKey: ['trips'],
    queryFn: () => apiRequest<TripRecord[]>('/trips'),
  });

  if (query.isLoading) return <PageSkeleton />;
  if (query.isError) return <ErrorState message={query.error.message} onRetry={() => void query.refetch()} />;

  const trips = query.data?.data ?? [];

  return (
    <div className="space-y-5">
      <PageHeader title={title} description={description} />

      {trips.length === 0 ? (
        <EmptyState title="No trips yet" description="Trips created in Dispatch Board will appear here." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {trips.map((trip) => (
            <Card key={trip.id} className="space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <Link
                    href={`${detailBasePath}/${trip.id}`}
                    className="font-mono text-base font-bold text-orbit-navy hover:underline"
                  >
                    {trip.code}
                  </Link>
                  <p className="text-xs text-muted">
                    {trip.vehicle ? `${trip.vehicle.name} (${trip.vehicle.regNo})` : 'Unassigned vehicle'} ·{' '}
                    {trip.driver?.user.name ?? 'Unassigned driver'}
                  </p>
                </div>
                <StatusBadge status={trip.status} />
              </div>

              {trip.vehicle && trip.loadSummary && (
                <OrbitRing
                  size={84}
                  currentWeightG={trip.loadSummary.totalWeightG}
                  maxWeightG={trip.vehicle.maxWeightG}
                  currentVolumeMl={trip.loadSummary.totalVolumeMl}
                  maxVolumeMl={trip.vehicle.maxVolumeMl}
                />
              )}

              <div className="flex items-center justify-between text-xs text-muted">
                <span>{trip.shipments?.length ?? 0} shipment(s) · {trip._count?.stops ?? 0} stops</span>
                <Link href={`${detailBasePath}/${trip.id}`} className="font-medium text-signal-orange hover:underline">
                  Inspect Trip →
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
