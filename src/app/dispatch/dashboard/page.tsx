'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  AlertTriangle,
  MapPin,
  Package,
  Route,
  Truck,
  UserCheck,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card } from '@/components/ui/primitives';
import { ErrorState, PageSkeleton } from '@/components/ui/states';
import { StatusBadge } from '@/components/ui/status-badge';
import { PageHeader } from '@/components/ui/telemetry';
import { apiRequest } from '@/lib/api-client';
import { formatVolumeFromMl, formatWeightFromGrams } from '@/lib/format';
import type {
  BlockReason,
  DriverRecord,
  LoadSummary,
  ShipmentRecord,
  TripRecord,
  VehicleRecord,
} from '@/types/domain';

interface OverviewPayload {
  shipments: { total: number; delivered: number; unassigned: number };
  trips: { active: number };
  fleet: {
    totalVehicles: number;
    maintenanceVehicles: number;
    activeVehicles: number;
    totalDrivers: number;
  };
  exceptions: { open: number };
}

interface OperationsPayload {
  shipmentsByStatus: Array<{ status: string; count: number }>;
  tripsByStatus: Array<{ status: string; count: number }>;
}

interface VehicleCandidate {
  vehicle: VehicleRecord;
  load: LoadSummary;
  eligible: boolean;
  blockReasons: BlockReason[];
}

interface DriverCandidate {
  driver: DriverRecord;
  eligible: boolean;
  blockReasons: BlockReason[];
}

const ACTIVE_TRIP_STATES = new Set(['ASSIGNED', 'ACCEPTED', 'IN_PROGRESS', 'PAUSED']);

export default function DispatchDashboardPage() {
  const overviewQuery = useQuery({
    queryKey: ['reports-overview'],
    queryFn: () => apiRequest<OverviewPayload>('/reports/overview'),
  });

  const opsQuery = useQuery({
    queryKey: ['reports-operations'],
    queryFn: () => apiRequest<OperationsPayload>('/reports/operations'),
  });

  const unassignedQuery = useQuery({
    queryKey: ['unassigned-shipments'],
    queryFn: () => apiRequest<ShipmentRecord[]>('/shipments?unassignedOnly=true'),
  });

  const tripsQuery = useQuery({
    queryKey: ['trips'],
    queryFn: () => apiRequest<TripRecord[]>('/trips?limit=25'),
  });

  const vehiclesQuery = useQuery({
    queryKey: ['eligible-vehicles', 0, 0],
    queryFn: () => apiRequest<VehicleCandidate[]>('/vehicles/eligible?weightG=0&volumeMl=0'),
  });

  const driversQuery = useQuery({
    queryKey: ['eligible-drivers', ''],
    queryFn: () => apiRequest<DriverCandidate[]>('/drivers/eligible'),
  });

  const shipmentChartData = useMemo(
    () =>
      (opsQuery.data?.data.shipmentsByStatus ?? []).map((row) => ({
        ...row,
        label: row.status.replaceAll('_', ' '),
      })),
    [opsQuery.data],
  );

  if (overviewQuery.isLoading) return <PageSkeleton />;
  if (overviewQuery.isError) {
    return (
      <ErrorState
        message={overviewQuery.error.message}
        onRetry={() => void overviewQuery.refetch()}
      />
    );
  }

  const overview = overviewQuery.data?.data;
  const unassigned = unassignedQuery.data?.data ?? [];
  const allTrips = tripsQuery.data?.data ?? [];
  const activeTrips = allTrips.filter((t) => ACTIVE_TRIP_STATES.has(t.status));
  const vehicles = vehiclesQuery.data?.data ?? [];
  const drivers = driversQuery.data?.data ?? [];

  const availableVehicles = vehicles.filter((v) => v.eligible).length;
  const availableDrivers = drivers.filter((d) => d.eligible).length;
  const waitingWeightG = unassigned.reduce((sum, s) => sum + s.weightG, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dispatch Overview"
        description="Live queue of unassigned loads, active road trips, and fleet availability."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/dispatch/live-map"
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border-subtle bg-surface px-3.5 text-xs font-medium text-orbit-navy transition-colors hover:bg-slate-50"
            >
              <MapPin className="h-3.5 w-3.5 text-slate-500" />
              Live Map
            </Link>
            <Link
              href="/dispatch/dispatch-board"
              className="inline-flex h-9 items-center gap-1.5 rounded-md bg-orbit-navy px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#142c52]"
            >
              Open Dispatch Board
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        }
      />

      {/* KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-4">
          <div className="flex items-center justify-between text-xs font-medium text-muted">
            <span>Ready to Dispatch</span>
            <Package className="h-4 w-4 text-slate-400" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-orbit-navy">
            {unassigned.length}
          </p>
          <p className="mt-0.5 text-[11px] text-muted">
            {unassigned.length > 0
              ? `${formatWeightFromGrams(waitingWeightG)} awaiting vehicle`
              : 'All confirmed orders assigned'}
          </p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between text-xs font-medium text-muted">
            <span>Active Trips</span>
            <Route className="h-4 w-4 text-slate-400" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-orbit-navy">
            {overview?.trips.active ?? activeTrips.length}
          </p>
          <p className="mt-0.5 text-[11px] text-muted">
            {overview?.shipments.delivered ?? 0} total delivered shipments
          </p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between text-xs font-medium text-muted">
            <span>Available Vehicles</span>
            <Truck className="h-4 w-4 text-slate-400" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-orbit-navy">
            {vehicles.length > 0 ? `${availableVehicles}/${vehicles.length}` : '—'}
          </p>
          <p className="mt-0.5 text-[11px] text-muted">
            {overview?.fleet.maintenanceVehicles ?? 0} locked in maintenance
          </p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between text-xs font-medium text-muted">
            <span>Drivers &amp; Exceptions</span>
            {(overview?.exceptions.open ?? 0) > 0 ? (
              <AlertTriangle className="h-4 w-4 text-status-warning" />
            ) : (
              <UserCheck className="h-4 w-4 text-slate-400" />
            )}
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-orbit-navy">
            {drivers.length > 0 ? `${availableDrivers}/${drivers.length}` : '—'}
          </p>
          <p className="mt-0.5 text-[11px] text-muted">
            {overview?.exceptions.open ?? 0} open operational exception(s)
          </p>
        </Card>
      </div>

      {/* Main Operational Workspace */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left: Queues & Active Trips */}
        <div className="space-y-5 lg:col-span-7">
          {/* Unassigned Shipments */}
          <Card className="overflow-x-auto p-0">
            <div className="flex items-center justify-between border-b border-border-subtle px-5 py-3.5">
              <div>
                <h2 className="font-display text-sm font-semibold text-orbit-navy">
                  Unassigned Shipments
                </h2>
                <p className="text-[11px] text-muted">
                  Confirmed loads ready for vehicle &amp; driver assignment
                </p>
              </div>
              <Link
                href="/dispatch/dispatch-board"
                className="text-xs font-medium text-electric-blue hover:underline"
              >
                Assign loads →
              </Link>
            </div>
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border-subtle bg-canvas text-[11px] font-semibold uppercase tracking-wide text-muted">
                <tr>
                  <th className="px-5 py-2.5">Tracking</th>
                  <th className="px-5 py-2.5">Route</th>
                  <th className="px-5 py-2.5">Cargo</th>
                  <th className="px-5 py-2.5">Service</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {unassigned.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-5 py-8 text-center text-muted">
                      Queue is clear — no unassigned shipments waiting.
                    </td>
                  </tr>
                ) : (
                  unassigned.slice(0, 5).map((s) => (
                    <tr key={s.id} className="hover:bg-slate-50/80">
                      <td className="px-5 py-3">
                        <p className="font-mono font-semibold text-orbit-navy">{s.trackingCode}</p>
                        <p className="text-[11px] text-muted">{s.receiverName}</p>
                      </td>
                      <td className="px-5 py-3 text-slate-700">
                        {s.pickupCity} → {s.dropoffCity}
                      </td>
                      <td className="px-5 py-3 font-mono text-slate-600">
                        {formatWeightFromGrams(s.weightG)} · {formatVolumeFromMl(s.volumeMl)}
                      </td>
                      <td className="px-5 py-3">
                        <span className="inline-flex rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-semibold text-slate-700">
                          {s.serviceType}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </Card>

          {/* Active Trips */}
          <Card className="overflow-x-auto p-0">
            <div className="flex items-center justify-between border-b border-border-subtle px-5 py-3.5">
              <div>
                <h2 className="font-display text-sm font-semibold text-orbit-navy">
                  Active Trips
                </h2>
                <p className="text-[11px] text-muted">
                  Trips currently assigned, accepted, or in transit
                </p>
              </div>
              <Link
                href="/dispatch/trips"
                className="text-xs font-medium text-electric-blue hover:underline"
              >
                All trips →
              </Link>
            </div>
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border-subtle bg-canvas text-[11px] font-semibold uppercase tracking-wide text-muted">
                <tr>
                  <th className="px-5 py-2.5">Trip</th>
                  <th className="px-5 py-2.5">Vehicle / Driver</th>
                  <th className="px-5 py-2.5">Loads</th>
                  <th className="px-5 py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {activeTrips.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-5 py-8 text-center text-muted">
                      No active trips on the road right now.
                    </td>
                  </tr>
                ) : (
                  activeTrips.slice(0, 6).map((trip) => (
                    <tr key={trip.id} className="hover:bg-slate-50/80">
                      <td className="px-5 py-3 font-mono font-semibold text-orbit-navy">
                        <Link href={`/dispatch/trips/${trip.id}`} className="hover:underline">
                          {trip.code}
                        </Link>
                      </td>
                      <td className="px-5 py-3">
                        <p className="font-medium text-slate-800">
                          {trip.vehicle ? trip.vehicle.name : 'Unassigned'}
                        </p>
                        <p className="text-[11px] text-muted">
                          {trip.driver?.user.name ?? 'No driver'}
                        </p>
                      </td>
                      <td className="px-5 py-3 font-mono text-slate-600">
                        {trip.shipments?.length ?? 0}
                      </td>
                      <td className="px-5 py-3">
                        <StatusBadge status={trip.status} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </Card>
        </div>

        {/* Right: Fleet & Driver Readiness + Compact Chart */}
        <div className="space-y-5 lg:col-span-5">
          <Card className="space-y-4">
            <div className="flex items-center justify-between border-b border-border-subtle pb-3">
              <h2 className="font-display text-sm font-semibold text-orbit-navy">
                Fleet &amp; Driver Availability
              </h2>
              <span className="text-[11px] text-muted">Live status</span>
            </div>

            <div className="space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                Vehicles
              </p>
              {vehicles.map((cand) => (
                <div
                  key={cand.vehicle.id}
                  className="flex items-center justify-between gap-2 rounded-md border border-border-subtle bg-canvas px-3 py-2 text-xs"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-orbit-navy">{cand.vehicle.name}</p>
                    <p className="font-mono text-[10px] text-muted">
                      {cand.vehicle.regNo}
                      {cand.vehicle.odometerKm !== undefined
                        ? ` · ${cand.vehicle.odometerKm.toLocaleString()} km`
                        : ''}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      cand.eligible
                        ? 'bg-emerald-50 text-emerald-text'
                        : cand.vehicle.state === 'IN_MAINTENANCE'
                          ? 'bg-amber-50 text-status-warning'
                          : 'bg-slate-200/80 text-slate-700'
                    }`}
                  >
                    {cand.eligible
                      ? 'Ready'
                      : cand.vehicle.state === 'IN_MAINTENANCE'
                        ? 'Maintenance'
                        : cand.vehicle.state === 'RETIRED'
                          ? 'Retired'
                          : 'Busy'}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-2 border-t border-border-subtle pt-3">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                Drivers
              </p>
              {drivers.map((cand) => (
                <div
                  key={cand.driver.id}
                  className="flex items-center justify-between gap-2 rounded-md border border-border-subtle bg-canvas px-3 py-2 text-xs"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-orbit-navy">{cand.driver.user.name}</p>
                    <p className="font-mono text-[10px] text-muted">{cand.driver.licenceClass}</p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      cand.eligible
                        ? 'bg-emerald-50 text-emerald-text'
                        : cand.driver.licenceExpired
                          ? 'bg-red-50 text-status-danger'
                          : 'bg-slate-200/80 text-slate-700'
                    }`}
                  >
                    {cand.eligible
                      ? 'Available'
                      : cand.driver.licenceExpired
                        ? 'Licence Exp.'
                        : 'On Trip'}
                  </span>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <h2 className="mb-3 font-display text-sm font-semibold text-orbit-navy">
              Shipments by Status
            </h2>
            {shipmentChartData.length === 0 ? (
              <p className="py-6 text-center text-xs text-muted">No shipment data yet.</p>
            ) : (
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={shipmentChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis dataKey="label" tick={{ fontSize: 9 }} interval={0} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 10 }} width={24} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#0B1B33" radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
