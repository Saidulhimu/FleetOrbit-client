'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowRight,
  CheckCircle2,
  Gauge,
  MapPin,
  Navigation,
  Package,
  Radio,
  ShieldCheck,
} from 'lucide-react';
import { Button, Card, Field, Input } from '@/components/ui/primitives';
import { EmptyState, ErrorState, PageSkeleton } from '@/components/ui/states';
import { StatusBadge } from '@/components/ui/status-badge';
import { PageHeader } from '@/components/ui/telemetry';
import { useToast } from '@/components/ui/toast';
import { apiRequest } from '@/lib/api-client';
import { getErrorMessage } from '@/lib/errors';
import type { ShipmentRecord, ShipmentStatus, TripRecord } from '@/types/domain';

const CLOSED_SHIPMENT_STATES = new Set<ShipmentStatus>([
  'DELIVERED',
  'RETURNED',
  'CANCELLED',
  'FAILED_ATTEMPT',
]);

function getNextStep(status: ShipmentStatus): { toStatus: ShipmentStatus; label: string } | null {
  switch (status) {
    case 'ASSIGNED':
      return { toStatus: 'PICKED_UP', label: 'Mark Picked Up' };
    case 'PICKED_UP':
      return { toStatus: 'IN_TRANSIT', label: 'Mark In Transit' };
    case 'IN_TRANSIT':
      return { toStatus: 'OUT_FOR_DELIVERY', label: 'Out for Delivery' };
    default:
      return null;
  }
}

/**
 * Great-circle distance in km with a realistic 1.25× Bangladesh highway factor.
 */
function estimateRoadDistanceKm(shipments: ShipmentRecord[]): number {
  let total = 0;
  for (const s of shipments) {
    if (
      Number.isFinite(s.pickupLat) &&
      Number.isFinite(s.pickupLng) &&
      Number.isFinite(s.dropoffLat) &&
      Number.isFinite(s.dropoffLng)
    ) {
      const toRad = (deg: number) => (deg * Math.PI) / 180;
      const dLat = toRad(s.dropoffLat - s.pickupLat);
      const dLng = toRad(s.dropoffLng - s.pickupLng);
      const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(toRad(s.pickupLat)) *
          Math.cos(toRad(s.dropoffLat)) *
          Math.sin(dLng / 2) ** 2;
      const km = 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      total += Math.max(8, Math.round(km * 1.25));
    }
  }
  return total > 0 ? total : 18;
}

export default function DriverActiveTripPage() {
  const queryClient = useQueryClient();
  const { pushToast } = useToast();
  const [odoKm, setOdoKm] = useState('');
  const [gpsStatus, setGpsStatus] = useState<string>('Idle');
  const [demoEstimateKm, setDemoEstimateKm] = useState<number | null>(null);
  const [busyShipmentId, setBusyShipmentId] = useState<string | null>(null);
  const [completing, setCompleting] = useState(false);

  const listQuery = useQuery({
    queryKey: ['driver-trips'],
    queryFn: () => apiRequest<TripRecord[]>('/trips?limit=50'),
  });

  const activeSummary = (listQuery.data?.data ?? []).find((t) =>
    ['ACCEPTED', 'IN_PROGRESS', 'PAUSED'].includes(t.status),
  );

  const detailQuery = useQuery({
    queryKey: ['trip', activeSummary?.id],
    queryFn: () => apiRequest<TripRecord>(`/trips/${activeSummary!.id}`),
    enabled: Boolean(activeSummary?.id),
  });

  const trip = detailQuery.data?.data ?? activeSummary;

  const tripShipments = useMemo(
    () => (trip?.shipments ?? []).map((link) => link.shipment),
    [trip?.shipments],
  );
  const estimatedTripKm = useMemo(
    () => estimateRoadDistanceKm(tripShipments),
    [tripShipments],
  );

  const minEndOdoKm = Math.max(trip?.startOdoKm ?? 0, trip?.vehicle?.odometerKm ?? 0);

  // Pre-fill odometer input with last recorded reading so driver never guesses.
  useEffect(() => {
    if (trip && !odoKm && minEndOdoKm >= 0) {
      setOdoKm(String(minEndOdoKm));
    }
  }, [trip, minEndOdoKm, odoKm]);

  if (listQuery.isLoading || (activeSummary && detailQuery.isLoading)) return <PageSkeleton />;
  if (listQuery.isError) return <ErrorState message={listQuery.error.message} />;
  if (detailQuery.isError) {
    return (
      <ErrorState
        message={detailQuery.error.message}
        onRetry={() => void detailQuery.refetch()}
      />
    );
  }

  if (!trip) {
    return (
      <EmptyState
        title="No active trip in progress"
        description="Accept an assignment from Driver Overview to begin."
      />
    );
  }

  const openShipments = tripShipments.filter((s) => !CLOSED_SHIPMENT_STATES.has(s.status));
  const parsedOdo = Number(odoKm || minEndOdoKm);
  const distanceDelta =
    Number.isFinite(parsedOdo) && parsedOdo >= (trip.startOdoKm ?? minEndOdoKm)
      ? parsedOdo - (trip.startOdoKm ?? minEndOdoKm)
      : 0;

  async function refreshTripData() {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['driver-trips'] }),
      queryClient.invalidateQueries({ queryKey: ['trip', trip!.id] }),
      queryClient.invalidateQueries({ queryKey: ['driver-pod-shipments'] }),
    ]);
  }

  async function startTrip() {
    try {
      const startVal = Number(odoKm || trip!.vehicle?.odometerKm || 0);
      await apiRequest(`/trips/${trip!.id}/start`, {
        method: 'POST',
        body: { startOdoKm: startVal },
      });
      setOdoKm(String(startVal));
      await refreshTripData();
      pushToast({ variant: 'success', title: `Trip started at ${startVal.toLocaleString()} km` });
    } catch (error) {
      pushToast({
        variant: 'error',
        title: 'Could not start trip',
        description: getErrorMessage(error),
      });
    }
  }

  async function advanceShipment(shipmentId: string, toStatus: ShipmentStatus, label: string) {
    setBusyShipmentId(shipmentId);
    try {
      await apiRequest(`/shipments/${shipmentId}/status`, {
        method: 'POST',
        body: { toStatus, reason: `Driver updated status to ${toStatus}` },
      });
      await refreshTripData();
      pushToast({ variant: 'success', title: `Shipment updated: ${label}` });
    } catch (error) {
      pushToast({
        variant: 'error',
        title: 'Could not update shipment',
        description: getErrorMessage(error),
      });
    } finally {
      setBusyShipmentId(null);
    }
  }

  async function sendBrowserGps() {
    if (!navigator.geolocation) {
      setGpsStatus('Browser geolocation not supported');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          await apiRequest(`/trips/${trip!.id}/location`, {
            method: 'POST',
            body: {
              lat: pos.coords.latitude,
              lng: pos.coords.longitude,
              accuracyM: pos.coords.accuracy,
              source: 'GPS',
            },
          });
          setGpsStatus(
            `Live GPS sent (${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)})`,
          );
        } catch (error) {
          setGpsStatus(getErrorMessage(error, 'GPS send failed'));
        }
      },
      () => setGpsStatus('Location permission denied'),
    );
  }

  async function sendSimulatedDemoPing() {
    try {
      const sampleShipment = tripShipments[0];
      const lat = sampleShipment?.dropoffLat ?? 23.7644 + (Math.random() - 0.5) * 0.04;
      const lng = sampleShipment?.dropoffLng ?? 90.3917 + (Math.random() - 0.5) * 0.04;
      await apiRequest(`/trips/${trip!.id}/location`, {
        method: 'POST',
        body: { lat, lng, source: 'SIMULATED' },
      });

      const baseOdo = trip!.startOdoKm ?? minEndOdoKm;
      const computedEnd = Math.max(minEndOdoKm, baseOdo + estimatedTripKm);
      setOdoKm(String(computedEnd));
      setDemoEstimateKm(estimatedTripKm);
      setGpsStatus(
        `Demo route ping sent · Estimated +${estimatedTripKm.toLocaleString()} km added to odometer`,
      );
      pushToast({
        variant: 'info',
        title: `Demo ping recorded (+${estimatedTripKm} km)`,
        description: `Closing odometer pre-filled at ${computedEnd.toLocaleString()} km.`,
      });
    } catch (error) {
      pushToast({
        variant: 'error',
        title: 'Simulator blocked',
        description: getErrorMessage(error),
      });
    }
  }

  async function completeTrip() {
    setCompleting(true);
    try {
      const endOdoKm = odoKm.trim() ? Number(odoKm) : minEndOdoKm;
      await apiRequest(`/trips/${trip!.id}/complete`, {
        method: 'POST',
        body: { endOdoKm },
      });
      await refreshTripData();
      pushToast({
        variant: 'success',
        title: 'Trip completed',
        description: 'Both driver and vehicle are now free for new assignments.',
      });
    } catch (error) {
      pushToast({
        variant: 'error',
        title: 'Cannot complete trip',
        description: getErrorMessage(error),
      });
    } finally {
      setCompleting(false);
    }
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title={trip.code}
        description={
          trip.vehicle
            ? `${trip.vehicle.name} (${trip.vehicle.regNo})`
            : 'Active trip execution & delivery progress'
        }
        actions={<StatusBadge status={trip.status} />}
      />

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left Main Workflow Column */}
        <div className="space-y-5 lg:col-span-8">
          {trip.status === 'ACCEPTED' && (
            <Card className="space-y-4">
              <div>
                <h2 className="font-display text-base font-semibold text-orbit-navy">
                  Step 1: Confirm Starting Odometer
                </h2>
                <p className="mt-0.5 text-xs text-muted">
                  Pre-filled from the vehicle&apos;s previous closing reading. Adjust only if your
                  dashboard meter reads higher.
                </p>
              </div>
              <Field
                label="Starting Odometer (km)"
                hint={`Last recorded reading: ${minEndOdoKm.toLocaleString()} km`}
              >
                <Input
                  type="number"
                  min={minEndOdoKm}
                  value={odoKm}
                  onChange={(e) => setOdoKm(e.target.value)}
                  className="font-mono"
                />
              </Field>
              <Button size="lg" className="w-full" onClick={() => void startTrip()}>
                Start Trip
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Card>
          )}

          {/* Shipments Progress */}
          <Card className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="inline-flex items-center gap-2 font-display text-base font-semibold text-orbit-navy">
                <Package className="h-4 w-4 text-slate-500" />
                Trip Shipments ({tripShipments.length})
              </h2>
              {openShipments.length === 0 && tripShipments.length > 0 ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-text">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  All deliveries closed
                </span>
              ) : (
                <span className="text-xs font-medium text-muted">
                  {openShipments.length} remaining
                </span>
              )}
            </div>

            {tripShipments.length === 0 ? (
              <p className="rounded-lg bg-canvas px-3 py-4 text-center text-xs text-muted">
                No shipments linked to this trip.
              </p>
            ) : (
              <div className="space-y-3">
                {tripShipments.map((shipment) => {
                  const nextStep = getNextStep(shipment.status);
                  const isClosed = CLOSED_SHIPMENT_STATES.has(shipment.status);
                  return (
                    <div
                      key={shipment.id}
                      className="rounded-lg border border-border-subtle bg-canvas p-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <p className="font-mono text-sm font-semibold text-orbit-navy">
                            {shipment.trackingCode}
                          </p>
                          <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-muted">
                            <MapPin className="h-3 w-3 shrink-0" />
                            {shipment.pickupCity} → {shipment.dropoffCity}
                          </p>
                        </div>
                        <StatusBadge status={shipment.status} />
                      </div>

                      <div className="mt-2.5 grid gap-1 text-xs text-slate-600 sm:grid-cols-2">
                        <p>
                          <span className="font-medium text-orbit-navy">Drop-off:</span>{' '}
                          {shipment.dropoffAddress}
                        </p>
                        <p>
                          <span className="font-medium text-orbit-navy">Receiver:</span>{' '}
                          {shipment.receiverName} ({shipment.receiverPhone})
                        </p>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-border-subtle pt-3">
                        {trip.status === 'IN_PROGRESS' && nextStep && (
                          <Button
                            size="sm"
                            disabled={busyShipmentId === shipment.id}
                            onClick={() =>
                              void advanceShipment(shipment.id, nextStep.toStatus, nextStep.label)
                            }
                          >
                            {busyShipmentId === shipment.id ? 'Updating...' : nextStep.label}
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Button>
                        )}

                        {trip.status === 'IN_PROGRESS' &&
                          shipment.status === 'OUT_FOR_DELIVERY' && (
                            <Link
                              href={`/driver/delivery-proof?shipmentId=${encodeURIComponent(shipment.id)}`}
                              className="inline-flex h-8 items-center gap-1.5 rounded-md bg-emerald-text px-3 text-xs font-medium text-white transition-colors hover:bg-emerald-800"
                            >
                              <ShieldCheck className="h-3.5 w-3.5" />
                              Confirm OTP &amp; Complete Delivery
                            </Link>
                          )}

                        {trip.status !== 'IN_PROGRESS' && !isClosed && (
                          <span className="text-xs text-muted">
                            Start the trip above to begin updating shipment status.
                          </span>
                        )}

                        {isClosed && (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-text">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Closed ({shipment.status.replaceAll('_', ' ')})
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          {/* GPS & Trip Completion */}
          {trip.status === 'IN_PROGRESS' && (
            <Card className="space-y-4">
              <div>
                <h2 className="font-display text-base font-semibold text-orbit-navy">
                  Location &amp; Complete Trip
                </h2>
                <p className="mt-0.5 text-xs text-muted">
                  Share live GPS while driving, or use Demo Ping to calculate estimated trip km
                  automatically.
                </p>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2">
                <Button variant="outline" onClick={() => void sendBrowserGps()}>
                  <Navigation className="h-4 w-4" />
                  Share Live GPS
                </Button>
                <Button variant="outline" onClick={() => void sendSimulatedDemoPing()}>
                  <Radio className="h-4 w-4 text-status-warning" />
                  Demo Ping (+~{estimatedTripKm} km)
                </Button>
              </div>

              <p className="rounded-md bg-canvas px-3 py-2 font-mono text-xs text-muted">
                Status: {gpsStatus}
              </p>

              <Field
                label="Closing Odometer (km)"
                hint={
                  demoEstimateKm
                    ? `Minimum ${minEndOdoKm.toLocaleString()} km · Demo added +${demoEstimateKm} km from pickup to drop-off`
                    : `Must be at least ${minEndOdoKm.toLocaleString()} km`
                }
              >
                <Input
                  type="number"
                  min={minEndOdoKm}
                  value={odoKm}
                  onChange={(e) => {
                    setOdoKm(e.target.value);
                    setDemoEstimateKm(null);
                  }}
                  className="font-mono"
                />
              </Field>

              {openShipments.length > 0 && (
                <p className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-950">
                  Complete all open shipment(s) above via OTP verification before finishing the
                  trip. Once completed, both you and the vehicle become free.
                </p>
              )}

              <Button
                size="lg"
                variant="secondary"
                className="w-full"
                disabled={completing || openShipments.length > 0}
                onClick={() => void completeTrip()}
              >
                {completing ? 'Completing Trip...' : 'Complete Trip & Free Vehicle'}
              </Button>
            </Card>
          )}
        </div>

        {/* Right Sticky Vehicle & Odometer Reference Panel */}
        <div className="lg:col-span-4">
          <Card className="sticky top-6 space-y-4">
            <div className="flex items-center gap-2 border-b border-border-subtle pb-3">
              <Gauge className="h-4 w-4 text-slate-500" />
              <h2 className="font-display text-sm font-semibold text-orbit-navy">
                Odometer Reference
              </h2>
            </div>

            <dl className="divide-y divide-border-subtle text-xs">
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-muted">Vehicle</dt>
                <dd className="text-right font-medium text-orbit-navy">
                  {trip.vehicle ? trip.vehicle.name : '—'}
                </dd>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-muted">Reg No</dt>
                <dd className="font-mono font-medium text-orbit-navy">
                  {trip.vehicle?.regNo ?? '—'}
                </dd>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-muted">Last Recorded Meter</dt>
                <dd className="font-mono font-semibold text-orbit-navy">
                  {(trip.vehicle?.odometerKm ?? 0).toLocaleString()} km
                </dd>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-muted">Trip Start Reading</dt>
                <dd className="font-mono font-medium text-orbit-navy">
                  {trip.startOdoKm !== null
                    ? `${trip.startOdoKm.toLocaleString()} km`
                    : 'Not started'}
                </dd>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-muted">Est. Route Distance</dt>
                <dd className="font-mono font-medium text-slate-700">
                  ~{estimatedTripKm.toLocaleString()} km
                </dd>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-muted">Entered Reading</dt>
                <dd className="font-mono font-semibold text-emerald-text">
                  {Number.isFinite(parsedOdo) ? `${parsedOdo.toLocaleString()} km` : '—'}
                  {distanceDelta > 0 && (
                    <span className="ml-1 text-[11px] font-normal text-muted">
                      (+{distanceDelta.toLocaleString()})
                    </span>
                  )}
                </dd>
              </div>
            </dl>

            <p className="rounded-md bg-canvas px-3 py-2 text-[11px] leading-relaxed text-muted">
              Odometer readings can only stay the same or increase — never go below the previous
              recorded meter.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}
