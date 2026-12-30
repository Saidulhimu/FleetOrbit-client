'use client';

import { useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Package,
  Search,
  Truck,
  UserCheck,
  X,
} from 'lucide-react';
import { AgentResultPanel, type AgentRunPayload } from '@/components/ai/agent-result-panel';
import { Button, Card, Input } from '@/components/ui/primitives';
import { OrbitRing } from '@/components/ui/orbit-ring';
import { EligibilityChecklist } from '@/components/ui/operational';
import { EmptyState, ErrorState, PageSkeleton } from '@/components/ui/states';
import { PageHeader } from '@/components/ui/telemetry';
import { useToast } from '@/components/ui/toast';
import { apiRequest } from '@/lib/api-client';
import { getErrorMessage } from '@/lib/errors';
import { formatVolumeFromMl, formatWeightFromGrams } from '@/lib/format';
import { cn } from '@/lib/utils';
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

interface DispatchFitMeta {
  totalWeightKg: number;
  totalVolumeL: number;
  shipmentCount: number;
  eligibleCount: number;
  excludedCount: number;
  topMatch: {
    vehicleId: string;
    vehicleName: string;
    regNo: string;
    remainingWeightKg: number;
    remainingVolumeL: number;
    weightUtilizationPct: number;
    volumeUtilizationPct: number;
    driverId: string | null;
    driverName: string | null;
    driverLicenceClass: string | null;
  } | null;
}

export default function DispatchBoardPage() {
  const queryClient = useQueryClient();
  const { pushToast } = useToast();
  const [selectedShipmentIds, setSelectedShipmentIds] = useState<string[]>([]);
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>('');
  const [selectedDriverId, setSelectedDriverId] = useState<string>('');
  const [resourceTab, setResourceTab] = useState<'vehicles' | 'drivers'>('vehicles');
  const [search, setSearch] = useState('');
  const [availableOnly, setAvailableOnly] = useState(false);
  const [assigning, setAssigning] = useState(false);
  const [findingMatch, setFindingMatch] = useState(false);
  const [agentResult, setAgentResult] = useState<AgentRunPayload<DispatchFitMeta> | null>(null);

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

  const allVehicles = useMemo(() => vehiclesQuery.data?.data ?? [], [vehiclesQuery.data]);
  const readyVehiclesCount = useMemo(
    () => allVehicles.filter((c) => c.eligible).length,
    [allVehicles],
  );
  const sortedVehicles = useMemo(() => {
    const list = [...allVehicles];
    list.sort((a, b) => Number(b.eligible) - Number(a.eligible));
    return availableOnly ? list.filter((c) => c.eligible) : list;
  }, [allVehicles, availableOnly]);

  const selectedVehicle = allVehicles.find((c) => c.vehicle.id === selectedVehicleId);

  const driversQuery = useQuery({
    queryKey: ['eligible-drivers', selectedVehicle?.vehicle.requiredLicence ?? ''],
    queryFn: () => {
      const lic = selectedVehicle?.vehicle.requiredLicence;
      return apiRequest<DriverCandidate[]>(
        lic ? `/drivers/eligible?requiredLicence=${lic}` : '/drivers/eligible',
      );
    },
  });

  const allDrivers = useMemo(() => driversQuery.data?.data ?? [], [driversQuery.data]);
  const readyDriversCount = useMemo(
    () => allDrivers.filter((c) => c.eligible).length,
    [allDrivers],
  );
  const sortedDrivers = useMemo(() => {
    const list = [...allDrivers];
    list.sort((a, b) => Number(b.eligible) - Number(a.eligible));
    return availableOnly ? list.filter((c) => c.eligible) : list;
  }, [allDrivers, availableOnly]);

  const selectedDriver = allDrivers.find((c) => c.driver.id === selectedDriverId);

  const readyToAssign =
    selectedShipmentIds.length > 0 && Boolean(selectedVehicleId) && Boolean(selectedDriverId);

  function toggleShipment(id: string) {
    setSelectedShipmentIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  function handleSelectVehicle(cand: VehicleCandidate) {
    setSelectedVehicleId(cand.vehicle.id);
    if (cand.eligible && !selectedDriverId) {
      setResourceTab('drivers');
    }
  }

  async function handleFindSuitableVehicle() {
    setFindingMatch(true);
    try {
      const res = await apiRequest<AgentRunPayload<DispatchFitMeta>>('/ai/agents/dispatch-fit', {
        method: 'POST',
        body: selectedShipmentIds.length > 0 ? { shipmentIds: selectedShipmentIds } : {},
      });
      setAgentResult(res.data);
    } catch (error) {
      pushToast({
        variant: 'error',
        title: 'Could not run Load Fit check',
        description: getErrorMessage(error),
      });
    } finally {
      setFindingMatch(false);
    }
  }

  function applyTopRecommendation() {
    const match = agentResult?.meta?.topMatch;
    if (!match) return;
    if (selectedShipmentIds.length === 0 && allUnassigned.length > 0) {
      setSelectedShipmentIds(allUnassigned.map((s) => s.id));
    }
    setSelectedVehicleId(match.vehicleId);
    if (match.driverId) {
      setSelectedDriverId(match.driverId);
    } else {
      setResourceTab('drivers');
    }
    pushToast({
      variant: 'success',
      title: `Selected ${match.vehicleName}`,
      description: match.driverName
        ? `Paired with ${match.driverName}. Review capacity and click Assign Trip.`
        : 'Now choose an available driver to finish assignment.',
    });
  }

  async function handleDispatchAssign() {
    if (!readyToAssign) return;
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
      setResourceTab('vehicles');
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

  const steps = [
    { label: 'Select Shipments', done: selectedShipmentIds.length > 0 },
    { label: 'Choose Vehicle', done: Boolean(selectedVehicle?.eligible) },
    { label: 'Choose Driver', done: Boolean(selectedDriver?.eligible) },
    { label: 'Confirm Dispatch', done: readyToAssign },
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        title="Dispatch Board"
        description="Assign unassigned shipments to eligible vehicles and licensed drivers."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              disabled={findingMatch}
              onClick={() => void handleFindSuitableVehicle()}
            >
              <Truck className="h-3.5 w-3.5" />
              {findingMatch ? 'Analyzing...' : 'Find Suitable Vehicle'}
            </Button>
            <button
              type="button"
              onClick={() => setAvailableOnly((prev) => !prev)}
              className={cn(
                'inline-flex h-8.5 items-center gap-2 rounded-md border px-3 text-xs font-medium transition-colors',
                availableOnly
                  ? 'border-orbit-navy bg-orbit-navy text-white'
                  : 'border-border-subtle bg-surface text-slate-700 hover:bg-slate-50',
              )}
            >
              <span
                className={cn(
                  'inline-flex h-3.5 w-3.5 items-center justify-center rounded border',
                  availableOnly ? 'border-white bg-white/15' : 'border-slate-300',
                )}
              >
                {availableOnly && <Check className="h-2.5 w-2.5" />}
              </span>
              Available only
            </button>
          </div>
        }
      />

      {agentResult && (
        <AgentResultPanel
          title="Dispatch & Load Fit Analysis"
          result={agentResult}
          onClose={() => setAgentResult(null)}
          action={
            agentResult.meta?.topMatch ? (
              <Button size="sm" variant="secondary" onClick={applyTopRecommendation}>
                Apply Top Match
              </Button>
            ) : undefined
          }
        />
      )}

      {/* Minimal Step Status Strip */}
      <div className="grid grid-cols-2 gap-2 rounded-lg border border-border-subtle bg-surface px-4 py-2.5 sm:grid-cols-4">
        {steps.map((step, index) => (
          <div key={step.label} className="flex items-center gap-2 text-xs">
            <span
              className={cn(
                'inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold transition-colors',
                step.done ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-500',
              )}
            >
              {step.done ? <Check className="h-3 w-3" /> : index + 1}
            </span>
            <span
              className={cn(
                'truncate font-medium',
                step.done ? 'text-orbit-navy' : 'text-slate-500',
              )}
            >
              {step.label}
            </span>
          </div>
        ))}
      </div>

      {/* Equal-Height 3-Column Workspace */}
      <div className="grid gap-4 xl:grid-cols-12">
        {/* Column 1: Unassigned Shipments */}
        <Card className="flex flex-col p-0 xl:col-span-4 xl:h-[calc(100vh-238px)] xl:min-h-[450px]">
          <div className="flex items-center justify-between border-b border-border-subtle px-4 py-3">
            <div className="flex items-center gap-2">
              <Package className="h-4 w-4 text-slate-400" />
              <h2 className="font-display text-sm font-semibold text-orbit-navy">
                Shipments Queue
              </h2>
            </div>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-700">
              {allUnassigned.length}
            </span>
          </div>

          {allUnassigned.length > 0 && (
            <div className="space-y-2 border-b border-border-subtle bg-slate-50/50 px-4 py-2.5">
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search tracking, city, receiver..."
                  className="h-8 bg-white pl-8 text-xs"
                />
              </div>
              <div className="flex items-center justify-between text-[11px] text-muted">
                <span>
                  <strong className="text-orbit-navy">{selectedShipmentIds.length}</strong> selected
                </span>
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

          <div className="flex-1 overflow-y-auto p-3">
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
              <div className="space-y-2">
                {filteredUnassigned.map((s) => {
                  const checked = selectedShipmentIds.includes(s.id);
                  return (
                    <label
                      key={s.id}
                      className={cn(
                        'block cursor-pointer rounded-lg border p-3 transition-colors',
                        checked
                          ? 'border-orbit-navy bg-slate-50 ring-1 ring-orbit-navy/10'
                          : 'border-border-subtle bg-white hover:border-slate-300 hover:bg-slate-50/60',
                      )}
                    >
                      <div className="flex items-start gap-2.5">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleShipment(s.id)}
                          className="mt-0.5 rounded border-slate-300 accent-orbit-navy"
                        />
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="font-mono text-xs font-semibold text-orbit-navy">
                              {s.trackingCode}
                            </p>
                            <span className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                              {s.serviceType}
                            </span>
                          </div>
                          <p className="text-xs text-slate-700">
                            {s.pickupCity} → {s.dropoffCity}
                          </p>
                          <div className="flex items-center justify-between gap-2 pt-0.5 text-[11px]">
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
          </div>
        </Card>

        {/* Column 2: Clean Tabbed Vehicles & Drivers */}
        <Card className="flex flex-col p-0 xl:col-span-4 xl:h-[calc(100vh-238px)] xl:min-h-[450px]">
          <div className="border-b border-border-subtle p-2.5">
            <div className="grid grid-cols-2 rounded-lg bg-slate-100 p-0.5">
              <button
                type="button"
                onClick={() => setResourceTab('vehicles')}
                className={cn(
                  'inline-flex items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-semibold transition-all',
                  resourceTab === 'vehicles'
                    ? 'bg-white text-orbit-navy shadow-xs'
                    : 'text-slate-600 hover:text-orbit-navy',
                )}
              >
                <Truck className="h-3.5 w-3.5" />
                Vehicles
                <span className="font-mono text-[10px] text-slate-500">
                  ({readyVehiclesCount}/{allVehicles.length})
                </span>
              </button>
              <button
                type="button"
                onClick={() => setResourceTab('drivers')}
                className={cn(
                  'inline-flex items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-semibold transition-all',
                  resourceTab === 'drivers'
                    ? 'bg-white text-orbit-navy shadow-xs'
                    : 'text-slate-600 hover:text-orbit-navy',
                )}
              >
                <UserCheck className="h-3.5 w-3.5" />
                Drivers
                <span className="font-mono text-[10px] text-slate-500">
                  ({readyDriversCount}/{allDrivers.length})
                </span>
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-3">
            {resourceTab === 'vehicles' ? (
              sortedVehicles.length === 0 ? (
                <p className="rounded-lg bg-canvas px-4 py-10 text-center text-xs text-muted">
                  No matching vehicles found.
                </p>
              ) : (
                <div className="space-y-2">
                  {sortedVehicles.map((cand) => {
                    const selected = selectedVehicleId === cand.vehicle.id;
                    const utilPct = Math.min(100, Math.max(0, cand.load.weightUtilizationPct));
                    return (
                      <button
                        key={cand.vehicle.id}
                        type="button"
                        onClick={() => handleSelectVehicle(cand)}
                        className={cn(
                          'w-full space-y-2 rounded-lg border p-3 text-left transition-colors',
                          selected
                            ? 'border-orbit-navy bg-slate-50 ring-1 ring-orbit-navy/15'
                            : cand.eligible
                              ? 'border-border-subtle bg-white hover:border-slate-300 hover:bg-slate-50/60'
                              : 'border-red-200/80 bg-red-50/25 hover:bg-red-50/45',
                        )}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold text-orbit-navy">
                              {cand.vehicle.name}
                            </p>
                            <p className="mt-0.5 font-mono text-[10px] text-muted">
                              {cand.vehicle.regNo}
                            </p>
                          </div>
                          <span
                            className={cn(
                              'shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold',
                              cand.eligible
                                ? 'bg-emerald-50 text-emerald-text'
                                : 'bg-red-100/80 text-status-danger',
                            )}
                          >
                            {cand.eligible
                              ? totalWeightG > 0
                                ? `${cand.load.weightUtilizationPct}% load`
                                : 'Ready'
                              : 'Unavailable'}
                          </span>
                        </div>

                        <div className="flex items-center justify-between text-[11px] text-slate-600">
                          <span className="font-mono">
                            {formatWeightFromGrams(cand.vehicle.maxWeightG)} ·{' '}
                            {formatVolumeFromMl(cand.vehicle.maxVolumeMl)}
                          </span>
                          <span className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[10px]">
                            {cand.vehicle.requiredLicence}
                          </span>
                        </div>

                        {totalWeightG > 0 && (
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                            <div
                              className={cn(
                                'h-full rounded-full transition-all',
                                cand.load.weightUtilizationPct > 100
                                  ? 'bg-status-danger'
                                  : 'bg-electric-blue',
                              )}
                              style={{ width: `${utilPct}%` }}
                            />
                          </div>
                        )}

                        <EligibilityChecklist
                          eligible={cand.eligible}
                          blockReasons={cand.blockReasons}
                        />
                      </button>
                    );
                  })}
                </div>
              )
            ) : sortedDrivers.length === 0 ? (
              <p className="rounded-lg bg-canvas px-4 py-10 text-center text-xs text-muted">
                No matching drivers found.
              </p>
            ) : (
              <div className="space-y-2">
                {sortedDrivers.map((cand) => {
                  const selected = selectedDriverId === cand.driver.id;
                  return (
                    <button
                      key={cand.driver.id}
                      type="button"
                      onClick={() => setSelectedDriverId(cand.driver.id)}
                      className={cn(
                        'w-full space-y-2 rounded-lg border p-3 text-left transition-colors',
                        selected
                          ? 'border-orbit-navy bg-slate-50 ring-1 ring-orbit-navy/15'
                          : cand.eligible
                            ? 'border-border-subtle bg-white hover:border-slate-300 hover:bg-slate-50/60'
                            : 'border-red-200/80 bg-red-50/25 hover:bg-red-50/45',
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-orbit-navy">
                            {cand.driver.user.name}
                          </p>
                          <p className="mt-0.5 font-mono text-[10px] text-muted">
                            {cand.driver.licenceNo}
                          </p>
                        </div>
                        <span className="shrink-0 rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[10px] font-medium text-slate-600">
                          {cand.driver.licenceClass}
                        </span>
                      </div>

                      <EligibilityChecklist
                        eligible={cand.eligible}
                        blockReasons={cand.blockReasons}
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </Card>

        {/* Column 3: Assignment Summary */}
        <Card className="flex flex-col p-0 xl:col-span-4 xl:h-[calc(100vh-238px)] xl:min-h-[450px]">
          <div className="flex items-center justify-between border-b border-border-subtle px-4 py-3">
            <h2 className="font-display text-sm font-semibold text-orbit-navy">
              Assignment Summary
            </h2>
            {totalPackages > 0 && (
              <span className="text-[11px] font-medium text-muted">{totalPackages} pkg</span>
            )}
          </div>

          <div className="flex flex-1 flex-col space-y-3 overflow-y-auto p-4">
            {/* Compact 3-Metric Cargo Bar */}
            <div className="grid grid-cols-3 divide-x divide-border-subtle rounded-lg border border-border-subtle bg-canvas text-center">
              <div className="py-2.5">
                <p className="font-mono text-sm font-bold text-orbit-navy">
                  {selectedShipmentIds.length}
                </p>
                <p className="text-[10px] text-muted">Loads</p>
              </div>
              <div className="py-2.5">
                <p className="font-mono text-sm font-bold text-orbit-navy">
                  {formatWeightFromGrams(totalWeightG)}
                </p>
                <p className="text-[10px] text-muted">Weight</p>
              </div>
              <div className="py-2.5">
                <p className="font-mono text-sm font-bold text-orbit-navy">
                  {formatVolumeFromMl(totalVolumeMl)}
                </p>
                <p className="text-[10px] text-muted">Volume</p>
              </div>
            </div>

            {selectedShipments.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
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

            {/* Capacity Ring */}
            {selectedVehicle ? (
              <div className="rounded-lg border border-border-subtle bg-white p-3">
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-muted">
                  Capacity Gauge — {selectedVehicle.vehicle.name}
                </p>
                <OrbitRing
                  currentWeightG={totalWeightG}
                  maxWeightG={selectedVehicle.vehicle.maxWeightG}
                  currentVolumeMl={totalVolumeMl}
                  maxVolumeMl={selectedVehicle.vehicle.maxVolumeMl}
                />
                {!selectedVehicle.eligible && (
                  <div className="mt-2.5 flex items-start gap-2 rounded-md bg-red-50 p-2 text-[11px] text-status-danger">
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>Select an available vehicle before assigning.</span>
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-lg border border-dashed border-border-subtle bg-canvas/50 px-4 py-7 text-center text-xs text-muted">
                Select a vehicle to preview weight &amp; volume utilization.
              </div>
            )}

            {/* Pairing Checklist */}
            <div className="divide-y divide-border-subtle rounded-lg border border-border-subtle bg-canvas text-xs">
              <button
                type="button"
                onClick={() => setResourceTab('vehicles')}
                className="flex w-full items-center justify-between px-3 py-2.5 text-left hover:bg-slate-100/70"
              >
                <span className="text-muted">Vehicle</span>
                <span className="inline-flex items-center gap-1.5 font-medium text-orbit-navy">
                  {selectedVehicle && (
                    <CheckCircle2
                      className={cn(
                        'h-3.5 w-3.5',
                        selectedVehicle.eligible ? 'text-emerald-text' : 'text-status-danger',
                      )}
                    />
                  )}
                  {selectedVehicle ? selectedVehicle.vehicle.name : 'Choose vehicle'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setResourceTab('drivers')}
                className="flex w-full items-center justify-between px-3 py-2.5 text-left hover:bg-slate-100/70"
              >
                <span className="text-muted">Driver</span>
                <span className="inline-flex items-center gap-1.5 font-medium text-orbit-navy">
                  {selectedDriver && (
                    <CheckCircle2
                      className={cn(
                        'h-3.5 w-3.5',
                        selectedDriver.eligible ? 'text-emerald-text' : 'text-status-danger',
                      )}
                    />
                  )}
                  {selectedDriver ? selectedDriver.driver.user.name : 'Choose driver'}
                </span>
              </button>
            </div>

            <div className="mt-auto space-y-2 pt-2">
              <Button
                className="w-full"
                size="lg"
                variant="secondary"
                disabled={assigning || !readyToAssign}
                onClick={() => void handleDispatchAssign()}
              >
                <Truck className="h-4 w-4" />
                {assigning ? 'Assigning Trip...' : 'Assign Trip'}
              </Button>
              <p className="text-center text-[10px] text-muted">
                Capacity, maintenance status, and licence validity are checked automatically.
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
