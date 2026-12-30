'use client';

import { useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, CheckCircle2, Search, Truck, X } from 'lucide-react';
import { Button, Card, Input } from '@/components/ui/primitives';
import { OrbitRing } from '@/components/ui/orbit-ring';
import { EligibilityChecklist } from '@/components/ui/operational';
import { EmptyState, ErrorState, PageSkeleton } from '@/components/ui/states';
import { PageHeader } from '@/components/ui/telemetry';
import { useToast } from '@/components/ui/toast';
import { apiRequest } from '@/lib/api-client';
import { getErrorMessage } from '@/lib/errors';
import { formatVolumeFromMl, formatWeightFromGrams } from '@/lib/format';
import type {
  BlockReason,
  DriverRecord,
  LoadSummary,
  ShipmentRecord,
  TripRecord,
  VehicleRecord,
} from '@/types/domain';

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

export default function DispatchBoardPage() {
  const queryClient = useQueryClient();
  const { pushToast } = useToast();
  const [selectedShipmentIds, setSelectedShipmentIds] = useState<string[]>([]);
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>('');
  const [selectedDriverId, setSelectedDriverId] = useState<string>('');
  const [search, setSearch] = useState('');
  const [availableOnly, setAvailableOnly] = useState(false);
  const [assigning, setAssigning] = useState(false);

  const shipmentsQuery = useQuery({
    queryKey: ['unassigned-shipments'],
    queryFn: () => apiRequest<ShipmentRecord[]>('/shipments?unassignedOnly=true'),
  });

  const allUnassigned = useMemo(() => shipmentsQuery.data?.data ?? [], [shipmentsQuery.data]);
  const filteredUnassigned = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return allUnassigned;
    return allUnassigned.filter(
      (s) =>
        s.trackingCode.toLowerCase().includes(q) ||
        s.pickupCity.toLowerCase().includes(q) ||
        s.dropoffCity.toLowerCase().includes(q) ||
        s.receiverName.toLowerCase().includes(q),
    );
  }, [allUnassigned, search]);

  const selectedShipments = allUnassigned.filter((s) => selectedShipmentIds.includes(s.id));
  const totalWeightG = selectedShipments.reduce((sum, s) => sum + s.weightG, 0);
  const totalVolumeMl = selectedShipments.reduce((sum, s) => sum + s.volumeMl, 0);
  const totalPackages = selectedShipments.reduce((sum, s) => sum + s.packageCount, 0);

  const vehiclesQuery = useQuery({
    queryKey: ['eligible-vehicles', totalWeightG, totalVolumeMl],
    queryFn: () =>
      apiRequest<VehicleCandidate[]>(
        `/vehicles/eligible?weightG=${totalWeightG}&volumeMl=${totalVolumeMl}`,
      ),
  });

  const sortedVehicles = useMemo(() => {
    const list = [...(vehiclesQuery.data?.data ?? [])];
    list.sort((a, b) => Number(b.eligible) - Number(a.eligible));
    return availableOnly ? list.filter((c) => c.eligible) : list;
  }, [vehiclesQuery.data, availableOnly]);

  const selectedVehicle = (vehiclesQuery.data?.data ?? []).find(
    (c) => c.vehicle.id === selectedVehicleId,
  );

  const driversQuery = useQuery({
    queryKey: ['eligible-drivers', selectedVehicle?.vehicle.requiredLicence ?? ''],
    queryFn: () => {
      const lic = selectedVehicle?.vehicle.requiredLicence;
      return apiRequest<DriverCandidate[]>(
        lic ? `/drivers/eligible?requiredLicence=${lic}` : '/drivers/eligible',
      );
    },
  });

  const sortedDrivers = useMemo(() => {
    const list = [...(driversQuery.data?.data ?? [])];
    list.sort((a, b) => Number(b.eligible) - Number(a.eligible));
    return availableOnly ? list.filter((c) => c.eligible) : list;
  }, [driversQuery.data, availableOnly]);

  const selectedDriver = (driversQuery.data?.data ?? []).find(
    (c) => c.driver.id === selectedDriverId,
  );

  function toggleShipment(id: string) {
    setSelectedShipmentIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  async function handleDispatchAssign() {
    if (selectedShipmentIds.length === 0 || !selectedVehicleId || !selectedDriverId) return;
    setAssigning(true);
    let createdTripId: string | null = null;
    try {
      const tripRes = await apiRequest<TripRecord>('/trips', {
        method: 'POST',
        body: { shipmentIds: selectedShipmentIds },
      });
      createdTripId = tripRes.data.id;
      await apiRequest(`/trips/${tripRes.data.id}/assign`, {
        method: 'POST',
        body: { vehicleId: selectedVehicleId, driverId: selectedDriverId },
      });
      createdTripId = null;
      pushToast({
        variant: 'success',
        title: `Trip ${tripRes.data.code} assigned`,
        description: 'Driver notified and vehicle reserved.',
      });
      setSelectedShipmentIds([]);
      setSelectedVehicleId('');
      setSelectedDriverId('');
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['unassigned-shipments'] }),
        queryClient.invalidateQueries({ queryKey: ['eligible-vehicles'] }),
        queryClient.invalidateQueries({ queryKey: ['eligible-drivers'] }),
        queryClient.invalidateQueries({ queryKey: ['trips'] }),
        queryClient.invalidateQueries({ queryKey: ['reports-overview'] }),
      ]);
    } catch (error) {
      if (createdTripId) {
        try {
          await apiRequest(`/trips/${createdTripId}/cancel`, {
            method: 'POST',
            body: { reason: 'Auto-cancelled after dispatch assignment validation failure.' },
          });
        } catch {
          // Best-effort cleanup of orphan draft trip.
        }
      }
      pushToast({
        variant: 'error',
        title: 'Assignment could not be completed',
        description: getErrorMessage(error, 'Please review vehicle and driver eligibility.'),
      });
    } finally {
      setAssigning(false);
    }
  }

  if (shipmentsQuery.isLoading) return <PageSkeleton />;
  if (shipmentsQuery.isError) {
    return (
      <ErrorState
        message={shipmentsQuery.error.message}
        onRetry={() => void shipmentsQuery.refetch()}
      />
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Dispatch Board"
        description="Match unassigned shipments with available vehicles and licensed drivers."
        actions={
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-border-subtle bg-surface px-3 py-1.5 text-xs font-medium text-slate-700">
            <input
              type="checkbox"
              checked={availableOnly}
              onChange={(e) => setAvailableOnly(e.target.checked)}
              className="rounded border-slate-300"
            />
            Show available only
          </label>
        }
      />

      <div className="grid gap-5 xl:grid-cols-12">
        {/* Column 1: Unassigned Shipment Queue */}
        <Card className="flex flex-col space-y-3 xl:col-span-4">
          <div className="flex items-center justify-between border-b border-border-subtle pb-3">
            <h2 className="font-display text-sm font-semibold text-orbit-navy">
              1. Unassigned Shipments
            </h2>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-medium text-slate-700">
              {allUnassigned.length}
            </span>
          </div>

          {allUnassigned.length > 0 && (
            <div className="space-y-2">
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search tracking, city, receiver..."
                  className="h-8.5 pl-8 text-xs"
                />
              </div>
              <div className="flex items-center justify-between text-[11px] text-muted">
                <span>{selectedShipmentIds.length} selected</span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedShipmentIds(filteredUnassigned.map((s) => s.id))}
                    className="font-medium text-electric-blue hover:underline"
                  >
                    Select all
                  </button>
                  {selectedShipmentIds.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setSelectedShipmentIds([])}
                      className="font-medium text-slate-500 hover:text-orbit-navy"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {filteredUnassigned.length === 0 ? (
            <EmptyState
              title={allUnassigned.length === 0 ? 'Queue clear' : 'No matches'}
              description={
                allUnassigned.length === 0
                  ? 'Confirmed shipments awaiting dispatch will appear here.'
                  : 'Try clearing your search filter.'
              }
            />
          ) : (
            <div className="max-h-[500px] space-y-2 overflow-y-auto pr-1">
              {filteredUnassigned.map((s) => {
                const checked = selectedShipmentIds.includes(s.id);
                return (
                  <label
                    key={s.id}
                    className={`block cursor-pointer rounded-lg border p-3 transition-colors ${
                      checked
                        ? 'border-electric-blue bg-blue-50/50'
                        : 'border-border-subtle bg-canvas hover:bg-slate-100/70'
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleShipment(s.id)}
                        className="mt-1"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-mono text-xs font-semibold text-orbit-navy">
                            {s.trackingCode}
                          </p>
                          <span className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                            {s.serviceType}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-700">
                          {s.pickupCity} → {s.dropoffCity}
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center justify-between gap-1 text-[11px]">
                          <span className="font-mono font-medium text-ink">
                            {formatWeightFromGrams(s.weightG)} · {formatVolumeFromMl(s.volumeMl)}
                          </span>
                          <span className="truncate text-muted">{s.receiverName}</span>
                        </div>
                      </div>
                    </div>
                  </label>
                );
              })}
            </div>
          )}
        </Card>

        {/* Column 2: Vehicles & Drivers */}
        <Card className="space-y-4 xl:col-span-4">
          <div className="flex items-center justify-between border-b border-border-subtle pb-3">
            <h2 className="font-display text-sm font-semibold text-orbit-navy">
              2. Select Vehicle &amp; Driver
            </h2>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                Vehicles ({sortedVehicles.length})
              </p>
            </div>
            <div className="max-h-[250px] space-y-2 overflow-y-auto pr-1">
              {sortedVehicles.length === 0 ? (
                <p className="rounded-md bg-canvas px-3 py-4 text-center text-xs text-muted">
                  No matching vehicles found.
                </p>
              ) : (
                sortedVehicles.map((cand) => {
                  const selected = selectedVehicleId === cand.vehicle.id;
                  const utilPct = Math.min(100, Math.max(0, cand.load.weightUtilizationPct));
                  return (
                    <button
                      key={cand.vehicle.id}
                      type="button"
                      onClick={() => setSelectedVehicleId(cand.vehicle.id)}
                      className={`w-full rounded-lg border p-3 text-left transition-colors ${
                        selected
                          ? 'border-orbit-navy bg-slate-100/90 ring-1 ring-orbit-navy/15'
                          : cand.eligible
                            ? 'border-border-subtle bg-white hover:bg-slate-50'
                            : 'border-red-200/80 bg-red-50/30 hover:bg-red-50/50'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-orbit-navy">
                            {cand.vehicle.name}
                          </p>
                          <p className="font-mono text-[10px] text-muted">
                            {cand.vehicle.regNo} · Max {formatWeightFromGrams(cand.vehicle.maxWeightG)}{' '}
                            / {formatVolumeFromMl(cand.vehicle.maxVolumeMl)}
                          </p>
                        </div>
                        <span
                          className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            cand.eligible
                              ? 'bg-emerald-50 text-emerald-text'
                              : 'bg-red-100/80 text-status-danger'
                          }`}
                        >
                          {cand.eligible ? `${cand.load.weightUtilizationPct}% load` : 'Unavailable'}
                        </span>
                      </div>

                      {totalWeightG > 0 && (
                        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                          <div
                            className={`h-full rounded-full transition-all ${
                              cand.load.weightUtilizationPct > 100
                                ? 'bg-status-danger'
                                : 'bg-electric-blue'
                            }`}
                            style={{ width: `${utilPct}%` }}
                          />
                        </div>
                      )}

                      <div className="mt-2">
                        <EligibilityChecklist
                          eligible={cand.eligible}
                          blockReasons={cand.blockReasons}
                        />
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          <div className="border-t border-border-subtle pt-3">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-muted">
              Drivers ({sortedDrivers.length})
            </p>
            <div className="max-h-[220px] space-y-2 overflow-y-auto pr-1">
              {sortedDrivers.length === 0 ? (
                <p className="rounded-md bg-canvas px-3 py-4 text-center text-xs text-muted">
                  No matching drivers found.
                </p>
              ) : (
                sortedDrivers.map((cand) => {
                  const selected = selectedDriverId === cand.driver.id;
                  return (
                    <button
                      key={cand.driver.id}
                      type="button"
                      onClick={() => setSelectedDriverId(cand.driver.id)}
                      className={`w-full rounded-lg border p-3 text-left transition-colors ${
                        selected
                          ? 'border-orbit-navy bg-slate-100/90 ring-1 ring-orbit-navy/15'
                          : cand.eligible
                            ? 'border-border-subtle bg-white hover:bg-slate-50'
                            : 'border-red-200/80 bg-red-50/30 hover:bg-red-50/50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-semibold text-orbit-navy">
                          {cand.driver.user.name}
                        </p>
                        <span className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[10px] font-medium text-slate-600">
                          {cand.driver.licenceClass}
                        </span>
                      </div>
                      <div className="mt-1.5">
                        <EligibilityChecklist
                          eligible={cand.eligible}
                          blockReasons={cand.blockReasons}
                        />
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </Card>

        {/* Column 3: Assignment Summary */}
        <div className="xl:col-span-4">
          <Card className="sticky top-6 space-y-4">
            <h2 className="border-b border-border-subtle pb-3 font-display text-sm font-semibold text-orbit-navy">
              3. Assignment Summary
            </h2>

            <div className="rounded-lg bg-canvas p-3.5 text-xs">
              <p className="text-[11px] font-medium text-muted">Selected Cargo</p>
              <p className="mt-1 font-mono text-sm font-bold text-orbit-navy">
                {selectedShipmentIds.length} shipment(s) · {formatWeightFromGrams(totalWeightG)} ·{' '}
                {formatVolumeFromMl(totalVolumeMl)}
              </p>
              {totalPackages > 0 && (
                <p className="mt-0.5 text-[11px] text-muted">{totalPackages} package(s) total</p>
              )}

              {selectedShipments.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-border-subtle pt-2.5">
                  {selectedShipments.map((s) => (
                    <span
                      key={s.id}
                      className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2 py-0.5 font-mono text-[10px] font-medium text-orbit-navy"
                    >
                      {s.trackingCode}
                      <button
                        type="button"
                        onClick={() => toggleShipment(s.id)}
                        aria-label={`Remove ${s.trackingCode}`}
                        className="text-slate-400 hover:text-status-danger"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {selectedVehicle ? (
              <div className="rounded-lg border border-border-subtle p-3.5">
                <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-wide text-muted">
                  Capacity Gauge — {selectedVehicle.vehicle.name}
                </p>
                <OrbitRing
                  currentWeightG={totalWeightG}
                  maxWeightG={selectedVehicle.vehicle.maxWeightG}
                  currentVolumeMl={totalVolumeMl}
                  maxVolumeMl={selectedVehicle.vehicle.maxVolumeMl}
                />
                {!selectedVehicle.eligible && (
                  <div className="mt-3 flex items-start gap-2 rounded-md bg-red-50 p-2.5 text-[11px] text-status-danger">
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>Choose an available vehicle or clear the issue first.</span>
                  </div>
                )}
              </div>
            ) : (
              <p className="rounded-lg border border-dashed border-border-subtle px-4 py-6 text-center text-xs text-muted">
                Select a vehicle from Column 2 to inspect load capacity.
              </p>
            )}

            <div className="space-y-1.5 rounded-lg border border-border-subtle bg-canvas px-3.5 py-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-muted">Vehicle</span>
                <span className="font-medium text-orbit-navy">
                  {selectedVehicle ? selectedVehicle.vehicle.name : 'Not selected'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted">Driver</span>
                <span className="inline-flex items-center gap-1 font-medium text-orbit-navy">
                  {selectedDriver && (
                    <CheckCircle2
                      className={`h-3.5 w-3.5 ${
                        selectedDriver.eligible ? 'text-emerald-text' : 'text-status-danger'
                      }`}
                    />
                  )}
                  {selectedDriver ? selectedDriver.driver.user.name : 'Not selected'}
                </span>
              </div>
            </div>

            <Button
              className="w-full"
              size="lg"
              variant="secondary"
              disabled={
                assigning ||
                selectedShipmentIds.length === 0 ||
                !selectedVehicleId ||
                !selectedDriverId
              }
              onClick={() => void handleDispatchAssign()}
            >
              <Truck className="h-4 w-4" />
              {assigning ? 'Assigning Trip...' : 'Assign Trip'}
            </Button>

            <p className="text-center text-[11px] text-muted">
              Capacity, maintenance status, and licence validity are checked automatically before
              dispatch.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}
