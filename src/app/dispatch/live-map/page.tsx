'use client';

import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card } from '@/components/ui/primitives';
import { MapPanel } from '@/components/ui/map-panel';
import { StaleGpsIndicator } from '@/components/ui/operational';
import { ErrorState, PageSkeleton } from '@/components/ui/states';
import { PageHeader } from '@/components/ui/telemetry';
import { apiRequest } from '@/lib/api-client';
import type { TrackingSource } from '@/types/domain';

interface LiveFleetRow {
  tripId: string;
  tripCode: string;
  tripStatus: string;
  driverName: string | null;
  vehicle: { name: string; regNo: string } | null;
  shipmentCount: number;
  latestLocation: {
    lat: number;
    lng: number;
    source: TrackingSource;
    recordedAt: string;
    stale: boolean;
  } | null;
}

export default function DispatchLiveMapPage() {
  const query = useQuery({
    queryKey: ['fleet-live-map'],
    queryFn: () => apiRequest<LiveFleetRow[]>('/tracking/fleet/live'),
    refetchInterval: 15_000,
  });

  const rows = useMemo(() => query.data?.data ?? [], [query.data]);
  const markers = useMemo(
    () =>
      rows.flatMap((row) => {
        const loc = row.latestLocation;
        if (!loc) return [];
        const color: 'orange' | 'red' | 'teal' =
          loc.source === 'SIMULATED' ? 'orange' : loc.stale ? 'red' : 'teal';
        return [
          {
            id: row.tripId,
            label: `${row.tripCode} (${row.vehicle?.regNo ?? 'N/A'})`,
            sublabel: `${loc.source} · ${row.driverName ?? 'Driver'}`,
            lat: loc.lat,
            lng: loc.lng,
            color,
          },
        ];
      }),
    [rows],
  );

  if (query.isLoading) return <PageSkeleton />;
  if (query.isError) return <ErrorState message={query.error.message} onRetry={() => void query.refetch()} />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Live Fleet Map"
        description="Distinguishes Live GPS, Stale last-known points, and SIMULATED demo coordinates."
      />
      <MapPanel markers={markers} heightClass="h-[460px]" />

      <div className="grid gap-4 md:grid-cols-2">
        {rows.length === 0 ? (
          <Card><p className="text-sm text-muted">No active trips on the road right now.</p></Card>
        ) : (
          rows.map((row) => (
            <Card key={row.tripId} className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="font-mono text-sm font-bold text-orbit-navy">{row.tripCode}</p>
                <span className="text-xs text-muted">{row.shipmentCount} shipment(s)</span>
              </div>
              <p className="text-xs text-muted">
                {row.vehicle ? `${row.vehicle.name} (${row.vehicle.regNo})` : '—'} · {row.driverName ?? '—'}
              </p>
              <StaleGpsIndicator
                source={row.latestLocation?.source}
                stale={row.latestLocation?.stale}
                recordedAt={row.latestLocation?.recordedAt}
              />
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
