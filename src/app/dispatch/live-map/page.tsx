'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, RefreshCw } from 'lucide-react';
import { Button, Card } from '@/components/ui/primitives';
import { MapPanel } from '@/components/ui/map-panel';
import { StaleGpsIndicator } from '@/components/ui/operational';
import { ErrorState, PageSkeleton } from '@/components/ui/states';
import { StatusBadge } from '@/components/ui/status-badge';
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

type SignalFilter = 'ALL' | 'LIVE' | 'DEMO' | 'NO_SIGNAL';

export default function DispatchLiveMapPage() {
  const [filter, setFilter] = useState<SignalFilter>('ALL');
  const [selectedTripId, setSelectedTripId] = useState<string | null>(null);

  const query = useQuery({
    queryKey: ['fleet-live-map'],
    queryFn: () => apiRequest<LiveFleetRow[]>('/tracking/fleet/live'),
    refetchInterval: 15_000,
  });

  const rows = useMemo(() => query.data?.data ?? [], [query.data]);

  const counts = useMemo(() => {
    let live = 0;
    let demo = 0;
    let staleOrMissing = 0;
    for (const row of rows) {
      const loc = row.latestLocation;
      if (!loc || loc.stale) staleOrMissing += 1;
      else if (loc.source === 'SIMULATED') demo += 1;
      else live += 1;
    }
    return { total: rows.length, live, demo, staleOrMissing };
  }, [rows]);

  const filteredRows = useMemo(() => {
    return rows.filter((row) => {
      const loc = row.latestLocation;
      if (filter === 'LIVE') return Boolean(loc && loc.source === 'GPS' && !loc.stale);
      if (filter === 'DEMO') return Boolean(loc && loc.source === 'SIMULATED');
      if (filter === 'NO_SIGNAL') return !loc || loc.stale;
      return true;
    });
  }, [rows, filter]);

  const markers = useMemo(
    () =>
      filteredRows.flatMap((row) => {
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
    [filteredRows],
  );

  const selectedRow = rows.find((r) => r.tripId === selectedTripId) ?? filteredRows[0] ?? null;

  if (query.isLoading) return <PageSkeleton />;
  if (query.isError) {
    return <ErrorState message={query.error.message} onRetry={() => void query.refetch()} />;
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Live Fleet Map"
        description="Real-time view of active road trips — refreshes automatically every 15 seconds."
        actions={
          <Button
            size="sm"
            variant="outline"
            disabled={query.isFetching}
            onClick={() => void query.refetch()}
          >
            <RefreshCw className={`h-3.5 w-3.5 ${query.isFetching ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        }
      />

      {/* Compact Signal Summary Bar */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: 'Active Trips', val: counts.total, tone: 'text-orbit-navy' },
          { label: 'Live GPS', val: counts.live, tone: 'text-emerald-text' },
          { label: 'Demo / Simulated', val: counts.demo, tone: 'text-status-warning' },
          { label: 'Stale / No Signal', val: counts.staleOrMissing, tone: 'text-status-danger' },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-lg border border-border-subtle bg-surface px-4 py-2.5"
          >
            <p className="text-[11px] font-medium text-muted">{item.label}</p>
            <p className={`mt-0.5 font-display text-xl font-bold ${item.tone}`}>{item.val}</p>
          </div>
        ))}
      </div>

      {/* Split Map + Trip List */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left: Filterable Active Trip List */}
        <Card className="flex flex-col space-y-3 lg:col-span-4">
          <div className="flex flex-wrap items-center gap-1.5 border-b border-border-subtle pb-3">
            {(
              [
                { id: 'ALL', label: 'All' },
                { id: 'LIVE', label: 'Live' },
                { id: 'DEMO', label: 'Demo' },
                { id: 'NO_SIGNAL', label: 'No Signal' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  filter === tab.id
                    ? 'bg-orbit-navy text-white'
                    : 'bg-canvas text-slate-600 hover:bg-slate-200/70'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="max-h-[450px] space-y-2 overflow-y-auto pr-1">
            {filteredRows.length === 0 ? (
              <p className="rounded-md bg-canvas px-3 py-8 text-center text-xs text-muted">
                No active trips match this filter.
              </p>
            ) : (
              filteredRows.map((row) => {
                const isSelected = selectedRow?.tripId === row.tripId;
                return (
                  <button
                    key={row.tripId}
                    type="button"
                    onClick={() => setSelectedTripId(row.tripId)}
                    className={`w-full space-y-1.5 rounded-lg border p-3 text-left transition-colors ${
                      isSelected
                        ? 'border-orbit-navy bg-slate-50 ring-1 ring-orbit-navy/10'
                        : 'border-border-subtle bg-white hover:bg-slate-50/70'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold text-orbit-navy">
                        {row.tripCode}
                      </span>
                      <StatusBadge status={row.tripStatus} />
                    </div>
                    <p className="text-[11px] text-slate-600">
                      {row.vehicle ? `${row.vehicle.name} (${row.vehicle.regNo})` : '—'} ·{' '}
                      {row.driverName ?? '—'}
                    </p>
                    <StaleGpsIndicator
                      source={row.latestLocation?.source}
                      stale={row.latestLocation?.stale}
                      recordedAt={row.latestLocation?.recordedAt}
                    />
                  </button>
                );
              })
            )}
          </div>
        </Card>

        {/* Right: Interactive Map & Selected Trip Bar */}
        <div className="space-y-3 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border-subtle bg-surface px-4 py-2 text-[11px] text-slate-600">
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-teal-600" />
                Live GPS
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                Simulated Demo
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-red-600" />
                Stale / Delayed
              </span>
            </div>
            <span className="font-mono text-[10px] text-muted">
              {markers.length} pin(s) plotted
            </span>
          </div>

          <div className="relative overflow-hidden rounded-xl border border-border-subtle bg-surface">
            <MapPanel markers={markers} heightClass="h-[440px]" />
            {markers.length === 0 && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-slate-900/20 backdrop-blur-[1px]">
                <p className="rounded-md border border-slate-200 bg-white/95 px-4 py-2 text-xs font-medium text-orbit-navy shadow-sm">
                  No GPS pings received yet for the selected filter.
                </p>
              </div>
            )}
          </div>

          {selectedRow && (
            <Card className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div className="space-y-0.5 text-xs">
                <p className="font-mono text-sm font-semibold text-orbit-navy">
                  {selectedRow.tripCode}{' '}
                  <span className="font-sans text-xs font-normal text-muted">
                    · {selectedRow.shipmentCount} shipment(s)
                  </span>
                </p>
                <p className="text-slate-600">
                  {selectedRow.vehicle
                    ? `${selectedRow.vehicle.name} (${selectedRow.vehicle.regNo})`
                    : 'No vehicle'}{' '}
                  · Driver: {selectedRow.driverName ?? '—'}
                </p>
                {selectedRow.latestLocation && (
                  <p className="font-mono text-[11px] text-muted">
                    Coordinates: {selectedRow.latestLocation.lat.toFixed(4)},{' '}
                    {selectedRow.latestLocation.lng.toFixed(4)}
                  </p>
                )}
              </div>
              <Link
                href={`/dispatch/trips/${selectedRow.tripId}`}
                className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border-subtle bg-canvas px-3 text-xs font-medium text-orbit-navy transition-colors hover:bg-slate-100"
              >
                Inspect Trip
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
