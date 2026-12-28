'use client';

import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, CheckCircle2, Truck } from 'lucide-react';
import { Button, Card } from '@/components/ui/primitives';
import { OrbitRing } from '@/components/ui/orbit-ring';
import { EligibilityChecklist } from '@/components/ui/operational';
import { EmptyState, ErrorState, PageSkeleton } from '@/components/ui/states';
import { PageHeader } from '@/components/ui/telemetry';
import { useToast } from '@/components/ui/toast';
import { apiRequest } from '@/lib/api-client';
import { formatVolumeFromMl, formatWeightFromGrams } from '@/lib/format';
import type { BlockReason, DriverRecord, LoadSummary, ShipmentRecord, TripRecord, VehicleRecord } from '@/types/domain';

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

/**
 * Signature 3-Column Dispatch Board Command Center (Section 12.8):
 * - Column 1: Confirmed unassigned shipment queue
 * - Column 2: Candidate Vehicles & Drivers with OrbitRing + EligibilityChecklist
 * - Column 3: Trip Summary, Load Totals, and Atomic Transactional Assign
 */
export default function DispatchBoardPage() {
  const queryClient = useQueryClient();
  const { pushToast } = useToast();
  const [selectedShipmentIds, setSelectedShipmentIds] = useState<string[]>([]);
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>('');
  const [selectedDriverId, setSelectedDriverId] = useState<string>('');
  const [assigning, setAssigning] = useState(false);

  const shipmentsQuery = useQuery({
    queryKey: ['unassigned-shipments'],
    queryFn: () => apiRequest<ShipmentRecord[]>('/shipments?unassignedOnly=true'),
  });

  const selectedShipments = (shipmentsQuery.data?.data ?? []).filter((s) =>
    selectedShipmentIds.includes(s.id),
  );
  const totalWeightG = selectedShipments.reduce((sum, s) => sum + s.weightG, 0);
  const totalVolumeMl = selectedShipments.reduce((sum, s) => sum + s.volumeMl, 0);

  const vehiclesQuery = useQuery({
    queryKey: ['eligible-vehicles', totalWeightG, totalVolumeMl],
    queryFn: () =>
      apiRequest<VehicleCandidate[]>(
        `/vehicles/eligible?weightG=${totalWeightG}&volumeMl=${totalVolumeMl}`,
      ),
  });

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
        title: `Trip ${tripRes.data.code} assigned!`,
        description: 'Driver notified and capacity/uniqueness verified inside transaction.',
      });
      setSelectedShipmentIds([]);
      setSelectedVehicleId('');
      setSelectedDriverId('');
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['unassigned-shipments'] }),
        queryClient.invalidateQueries({ queryKey: ['eligible-vehicles'] }),
        queryClient.invalidateQueries({ queryKey: ['eligible-drivers'] }),
        queryClient.invalidateQueries({ queryKey: ['trips'] }),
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
        title: 'Assignment blocked by server',
        description: error instanceof Error ? error.message : 'Validation failed.',
      });
    } finally {
      setAssigning(false);
    }
  }

  if (shipmentsQuery.isLoading) return <PageSkeleton />;
  if (shipmentsQuery.isError) {
    return <ErrorState message={shipmentsQuery.error.message} onRetry={() => void shipmentsQuery.refetch()} />;
  }

  const unassigned = shipmentsQuery.data?.data ?? [];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Dispatch Board — 3-Column Command Center"
        description="Server-validated weight (grams), cargo volume (ml), maintenance locks, and driver licence eligibility."
      />

      <div className="grid gap-5 xl:grid-cols-3">
        {/* Column 1: Unassigned Shipment Queue */}
        <Card className="flex flex-col space-y-3">
          <div className="flex items-center justify-between border-b border-border-subtle pb-3">
            <h2 className="font-display text-base font-semibold text-orbit-navy">
              1. Unassigned Queue
            </h2>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 font-mono text-xs text-muted">
              {unassigned.length}
            </span>
          </div>

          {unassigned.length === 0 ? (
            <EmptyState
              title="Queue clear"
              description="Confirmed shipments awaiting dispatch will appear here."
            />
          ) : (
            <div className="max-h-[540px] space-y-2 overflow-y-auto pr-1">
              {unassigned.map((s) => {
                const checked = selectedShipmentIds.includes(s.id);
                return (
                  <label
                    key={s.id}
                    className={`block cursor-pointer rounded-md border p-3 transition-colors ${
                      checked
                        ? 'border-signal-orange bg-orange-50'
                        : 'border-border-subtle bg-canvas hover:bg-slate-100'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleShipment(s.id)}
                          className="mt-1"
                        />
                        <div>
                          <p className="font-mono text-xs font-bold text-orbit-navy">
                            {s.trackingCode}
                          </p>
                          <p className="text-xs text-muted">
                            {s.pickupCity} → {s.dropoffCity}
                          </p>
                          <p className="mt-1 font-mono text-[11px] font-medium text-ink">
                            {formatWeightFromGrams(s.weightG)} · {formatVolumeFromMl(s.volumeMl)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </label>
                );
              })}
            </div>
          )}
        </Card>

        {/* Column 2: Eligible Vehicles & Drivers */}
        <Card className="space-y-5">
          <div>
            <h2 className="mb-3 border-b border-border-subtle pb-3 font-display text-base font-semibold text-orbit-navy">
              2. Candidate Vehicles &amp; Drivers
            </h2>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">Vehicles</p>
            <div className="max-h-60 space-y-2 overflow-y-auto pr-1">
              {(vehiclesQuery.data?.data ?? []).map((cand) => {
                const selected = selectedVehicleId === cand.vehicle.id;
                return (
                  <button
                    key={cand.vehicle.id}
                    type="button"
                    onClick={() => setSelectedVehicleId(cand.vehicle.id)}
                    className={`w-full rounded-md border p-3 text-left transition-colors ${
                      selected
                        ? 'border-orbit-navy bg-slate-100'
                        : cand.eligible
                          ? 'border-border-subtle bg-canvas hover:bg-slate-50'
                          : 'border-red-200 bg-red-50/40'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-orbit-navy">{cand.vehicle.name}</p>
                        <p className="font-mono text-[11px] text-muted">
                          {cand.vehicle.regNo} · Max {formatWeightFromGrams(cand.vehicle.maxWeightG)} /{' '}
                          {formatVolumeFromMl(cand.vehicle.maxVolumeMl)}
                        </p>
                      </div>
                      <span className="font-mono text-xs font-bold text-ink">
                        {cand.load.weightUtilizationPct}%
                      </span>
                    </div>
                    <div className="mt-2">
                      <EligibilityChecklist eligible={cand.eligible} blockReasons={cand.blockReasons} />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">Drivers</p>
            <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
              {(driversQuery.data?.data ?? []).map((cand) => {
                const selected = selectedDriverId === cand.driver.id;
                return (
                  <button
                    key={cand.driver.id}
                    type="button"
                    onClick={() => setSelectedDriverId(cand.driver.id)}
                    className={`w-full rounded-md border p-3 text-left transition-colors ${
                      selected
                        ? 'border-orbit-navy bg-slate-100'
                        : cand.eligible
                          ? 'border-border-subtle bg-canvas hover:bg-slate-50'
                          : 'border-red-200 bg-red-50/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-orbit-navy">{cand.driver.user.name}</p>
                      <span className="font-mono text-[11px] text-muted">{cand.driver.licenceClass}</span>
                    </div>
                    <div className="mt-1.5">
                      <EligibilityChecklist eligible={cand.eligible} blockReasons={cand.blockReasons} />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </Card>

        {/* Column 3: Trip Summary, Orbit Ring & Assign */}
        <Card className="space-y-5">
          <h2 className="border-b border-border-subtle pb-3 font-display text-base font-semibold text-orbit-navy">
            3. Trip Summary &amp; Assign
          </h2>

          <div className="rounded-md bg-canvas p-4 text-sm space-y-1">
            <p className="text-xs text-muted">Selected Load</p>
            <p className="font-mono text-base font-bold text-orbit-navy">
              {selectedShipmentIds.length} shipment(s) · {formatWeightFromGrams(totalWeightG)} ·{' '}
              {formatVolumeFromMl(totalVolumeMl)}
            </p>
          </div>

          {selectedVehicle ? (
            <div className="rounded-md border border-border-subtle p-4">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted">
                Orbit Ring — {selectedVehicle.vehicle.name}
              </p>
              <OrbitRing
                currentWeightG={totalWeightG}
                maxWeightG={selectedVehicle.vehicle.maxWeightG}
                currentVolumeMl={totalVolumeMl}
                maxVolumeMl={selectedVehicle.vehicle.maxVolumeMl}
              />
              {!selectedVehicle.eligible && (
                <div className="mt-3 flex items-start gap-2 rounded bg-red-50 p-2.5 text-xs text-status-danger">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>Server will reject this vehicle until all blocking reasons are cleared.</span>
                </div>
              )}
            </div>
          ) : (
            <p className="rounded-md border border-dashed border-border-subtle p-6 text-center text-xs text-muted">
              Select a candidate vehicle to inspect the Orbit Ring capacity gauge.
            </p>
          )}

          {selectedDriver && (
            <div className="flex items-center gap-2 rounded-md border border-border-subtle bg-canvas px-3 py-2 text-xs">
              <CheckCircle2 className={`h-4 w-4 ${selectedDriver.eligible ? 'text-status-success' : 'text-status-danger'}`} />
              <span>Driver: <strong>{selectedDriver.driver.user.name}</strong> ({selectedDriver.driver.licenceClass})</span>
            </div>
          )}

          <Button
            className="w-full"
            size="lg"
            disabled={assigning || selectedShipmentIds.length === 0 || !selectedVehicleId || !selectedDriverId}
            onClick={() => void handleDispatchAssign()}
          >
            <Truck className="h-4 w-4" />
            {assigning ? 'Validating & Assigning...' : 'Create Trip & Assign'}
          </Button>
          <p className="text-[11px] text-muted">
            Note: Clicking Assign executes a PostgreSQL transaction with <code>FOR UPDATE</code> row locks and partial unique index checks.
          </p>
        </Card>
      </div>
    </div>
  );
}
