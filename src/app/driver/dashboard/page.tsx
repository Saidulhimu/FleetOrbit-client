'use client';

import Link from 'next/link';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowRight,
  CheckCircle2,
  FileCheck2,
  Gauge,
  Package,
  ShieldAlert,
  Truck,
} from 'lucide-react';
import { Button, Card } from '@/components/ui/primitives';
import { ErrorState, PageSkeleton } from '@/components/ui/states';
import { StatusBadge } from '@/components/ui/status-badge';
import { PageHeader } from '@/components/ui/telemetry';
import { useToast } from '@/components/ui/toast';
import { apiRequest } from '@/lib/api-client';
import { getErrorMessage } from '@/lib/errors';
import { formatDate } from '@/lib/utils';
import type { DriverRecord, ShipmentRecord, TripRecord } from '@/types/domain';

function getDaysUntil(dateString: string): number {
  const target = new Date(dateString);
  const diffMs = target.getTime() - Date.now();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

export default function DriverDashboardPage() {
  const queryClient = useQueryClient();
  const { pushToast } = useToast();

  const tripsQuery = useQuery({
    queryKey: ['driver-trips'],
    queryFn: () => apiRequest<TripRecord[]>('/trips?limit=50'),
  });

  const profileQuery = useQuery({
    queryKey: ['driver-me'],
    queryFn: () => apiRequest<DriverRecord>('/drivers/me'),
    retry: 0,
  });

  const shipmentsQuery = useQuery({
    queryKey: ['driver-pod-shipments'],
    queryFn: () => apiRequest<ShipmentRecord[]>('/shipments?limit=100'),
  });

  async function respond(tripId: string, action: 'accept' | 'decline') {
    try {
      await apiRequest(`/trips/${tripId}/${action}`, {
        method: 'POST',
        body: action === 'decline' ? { reason: 'Driver unavailable for this window' } : undefined,
      });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['driver-trips'] }),
        queryClient.invalidateQueries({ queryKey: ['driver-me'] }),
      ]);
      pushToast({ variant: 'success', title: `Trip ${action}ed` });
    } catch (error) {
      pushToast({
        variant: 'error',
        title: 'Action failed',
        description: getErrorMessage(error),
      });
    }
  }

  if (tripsQuery.isLoading) return <PageSkeleton />;
  if (tripsQuery.isError) {
    return (
      <ErrorState
        message={tripsQuery.error.message}
        onRetry={() => void tripsQuery.refetch()}
      />
    );
  }

  const allTrips = tripsQuery.data?.data ?? [];
  const activeTrips = allTrips.filter((t) =>
    ['ASSIGNED', 'ACCEPTED', 'IN_PROGRESS', 'PAUSED'].includes(t.status),
  );
  const completedTrips = allTrips.filter((t) => t.status === 'COMPLETED');
  const active = activeTrips[0] ?? null;

  const allShipments = shipmentsQuery.data?.data ?? [];
  const deliveredCount = allShipments.filter((s) => s.status === 'DELIVERED').length;

  const latestVehicleTrip = active ?? completedTrips[0] ?? allTrips.find((t) => t.vehicle);
  const currentOdometer =
    latestVehicleTrip?.vehicle?.odometerKm ?? latestVehicleTrip?.endOdoKm ?? null;
  const vehicleLabel = latestVehicleTrip?.vehicle
    ? `${latestVehicleTrip.vehicle.name} (${latestVehicleTrip.vehicle.regNo})`
    : 'No vehicle assigned';

  const profile = profileQuery.data?.data ?? null;
  const licenceDaysLeft = profile ? getDaysUntil(profile.licenceExpiry) : null;
  const licenceExpired = licenceDaysLeft !== null && licenceDaysLeft <= 0;
  const licenceExpiringSoon =
    licenceDaysLeft !== null && licenceDaysLeft > 0 && licenceDaysLeft <= 30;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Driver Overview"
        description="Your current assignment, delivery record, licence validity, and vehicle odometer."
      />

      {/* KPI Summary Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-4">
          <div className="flex items-center justify-between text-xs font-medium text-muted">
            <span>Assigned Trips</span>
            <Truck className="h-4 w-4 text-slate-400" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-orbit-navy">
            {activeTrips.length}
          </p>
          <p className="mt-0.5 text-[11px] text-muted">
            {active ? `Active: ${active.code}` : 'Ready for next dispatch'}
          </p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between text-xs font-medium text-muted">
            <span>Successful Deliveries</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-text" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-orbit-navy">{deliveredCount}</p>
          <p className="mt-0.5 text-[11px] text-muted">
            {completedTrips.length} completed trip(s)
          </p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between text-xs font-medium text-muted">
            <span>Vehicle Odometer</span>
            <Gauge className="h-4 w-4 text-slate-400" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-orbit-navy">
            {currentOdometer !== null ? `${currentOdometer.toLocaleString()} km` : '—'}
          </p>
          <p className="mt-0.5 truncate text-[11px] text-muted">{vehicleLabel}</p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between text-xs font-medium text-muted">
            <span>Licence Validity</span>
            {licenceExpired ? (
              <ShieldAlert className="h-4 w-4 text-status-danger" />
            ) : (
              <FileCheck2 className="h-4 w-4 text-slate-400" />
            )}
          </div>
          <p
            className={`mt-2 font-display text-2xl font-bold ${
              licenceExpired
                ? 'text-status-danger'
                : licenceExpiringSoon
                  ? 'text-status-warning'
                  : 'text-orbit-navy'
            }`}
          >
            {licenceDaysLeft === null
              ? '—'
              : licenceExpired
                ? 'Expired'
                : `${licenceDaysLeft}d left`}
          </p>
          <p className="mt-0.5 text-[11px] text-muted">
            {profile ? `${profile.licenceClass} · Exp ${formatDate(profile.licenceExpiry)}` : '—'}
          </p>
        </Card>
      </div>

      {/* Main 2-Column Workspace */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Current Assignment Card */}
        <Card className="flex flex-col justify-between space-y-5 lg:col-span-7">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-base font-semibold text-orbit-navy">
                Current Assignment
              </h2>
              {active && <StatusBadge status={active.status} />}
            </div>

            {!active ? (
              <div className="rounded-lg border border-dashed border-border-subtle bg-canvas px-4 py-10 text-center">
                <p className="text-sm font-medium text-orbit-navy">No active assignment</p>
                <p className="mt-1 text-xs text-muted">
                  New trips assigned by dispatch will appear here automatically.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {active.status === 'ASSIGNED' && (
                  <div className="rounded-md border border-blue-200 bg-blue-50 px-3.5 py-2.5 text-xs text-blue-950">
                    A new trip has been assigned to you. Accept it to begin loading and tracking.
                  </div>
                )}

                <div className="rounded-lg border border-border-subtle bg-canvas p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-mono text-lg font-bold text-orbit-navy">{active.code}</p>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-muted">
                      <Package className="h-3.5 w-3.5" />
                      {active.shipments?.length ?? 0} shipment(s)
                    </span>
                  </div>

                  <dl className="mt-3 grid gap-2 text-xs sm:grid-cols-2">
                    <div>
                      <dt className="text-muted">Assigned Vehicle</dt>
                      <dd className="font-medium text-orbit-navy">
                        {active.vehicle
                          ? `${active.vehicle.name} (${active.vehicle.regNo})`
                          : 'Pending assignment'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-muted">Last Vehicle Odometer</dt>
                      <dd className="font-mono font-medium text-orbit-navy">
                        {active.vehicle?.odometerKm !== undefined
                          ? `${active.vehicle.odometerKm.toLocaleString()} km`
                          : '—'}
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>
            )}
          </div>

          {active && (
            <div className="pt-1">
              {active.status === 'ASSIGNED' ? (
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <Button size="lg" onClick={() => void respond(active.id, 'accept')}>
                    Accept Trip
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    onClick={() => void respond(active.id, 'decline')}
                  >
                    Decline
                  </Button>
                </div>
              ) : (
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <Link
                    href="/driver/active-trip"
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-orbit-navy px-4 text-sm font-semibold text-white transition-colors hover:bg-[#142c52]"
                  >
                    Open Active Trip
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/driver/delivery-proof"
                    className="inline-flex h-10 items-center justify-center rounded-md border border-border-subtle bg-surface px-4 text-sm font-medium text-orbit-navy transition-colors hover:bg-slate-50"
                  >
                    Delivery Proof (OTP)
                  </Link>
                </div>
              )}
            </div>
          )}
        </Card>

        {/* Driver & Licence Details */}
        <Card className="space-y-4 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-orbit-navy">
              Licence &amp; Readiness
            </h2>
            {profile && (
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                  licenceExpired
                    ? 'bg-red-50 text-status-danger'
                    : licenceExpiringSoon
                      ? 'bg-amber-50 text-status-warning'
                      : 'bg-emerald-50 text-emerald-text'
                }`}
              >
                {licenceExpired ? 'Expired' : licenceExpiringSoon ? 'Expiring Soon' : 'Valid'}
              </span>
            )}
          </div>

          {profile ? (
            <dl className="divide-y divide-border-subtle text-xs">
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-muted">Driver Name</dt>
                <dd className="font-medium text-orbit-navy">{profile.user.name}</dd>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-muted">Licence No</dt>
                <dd className="font-mono font-medium text-orbit-navy">{profile.licenceNo}</dd>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-muted">Licence Class</dt>
                <dd className="font-medium text-orbit-navy">{profile.licenceClass}</dd>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-muted">Expiry Date</dt>
                <dd className="font-medium text-orbit-navy">
                  {formatDate(profile.licenceExpiry)}
                </dd>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-muted">Duty State</dt>
                <dd className="font-medium text-orbit-navy">
                  {profile.dutyState.replaceAll('_', ' ')}
                </dd>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-muted">Total Trips Recorded</dt>
                <dd className="font-mono font-medium text-orbit-navy">{allTrips.length}</dd>
              </div>
            </dl>
          ) : (
            <p className="rounded-lg bg-canvas p-4 text-xs text-muted">
              Driver licence profile not linked yet. Contact Admin or Fleet Manager.
            </p>
          )}

          <Link
            href="/driver/profile"
            className="inline-flex text-xs font-medium text-electric-blue hover:underline"
          >
            {licenceExpired || licenceExpiringSoon
              ? 'Submit licence renewal proof →'
              : 'View full profile & licence →'}
          </Link>
        </Card>
      </div>

      {/* Recent Completed Trips */}
      <Card className="overflow-x-auto p-0">
        <div className="flex items-center justify-between border-b border-border-subtle px-5 py-3.5">
          <h2 className="font-display text-sm font-semibold text-orbit-navy">
            Recent Completed Trips
          </h2>
          <Link href="/driver/history" className="text-xs font-medium text-electric-blue hover:underline">
            View all history
          </Link>
        </div>
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border-subtle bg-canvas text-[11px] font-semibold uppercase tracking-wide text-muted">
            <tr>
              <th className="px-5 py-2.5">Trip Code</th>
              <th className="px-5 py-2.5">Vehicle</th>
              <th className="px-5 py-2.5">Shipments</th>
              <th className="px-5 py-2.5">Closing Odometer</th>
              <th className="px-5 py-2.5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle text-xs">
            {completedTrips.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-5 py-8 text-center text-muted">
                  No completed trips recorded yet.
                </td>
              </tr>
            ) : (
              completedTrips.slice(0, 5).map((trip) => (
                <tr key={trip.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3 font-mono font-semibold text-orbit-navy">
                    <Link href={`/driver/trips/${trip.id}`} className="hover:underline">
                      {trip.code}
                    </Link>
                  </td>
                  <td className="px-5 py-3 text-slate-600">
                    {trip.vehicle ? `${trip.vehicle.name} (${trip.vehicle.regNo})` : '—'}
                  </td>
                  <td className="px-5 py-3 font-mono text-slate-600">
                    {trip.shipments?.length ?? 0}
                  </td>
                  <td className="px-5 py-3 font-mono text-slate-600">
                    {trip.endOdoKm !== null ? `${trip.endOdoKm.toLocaleString()} km` : '—'}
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
  );
}
