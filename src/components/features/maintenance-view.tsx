'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, Play, ShieldCheck } from 'lucide-react';
import { Button, Card, Field, Input, Select } from '@/components/ui/primitives';
import { EmptyState, ErrorState, PageSkeleton } from '@/components/ui/states';
import { StatusBadge } from '@/components/ui/status-badge';
import { PageHeader } from '@/components/ui/telemetry';
import { useToast } from '@/components/ui/toast';
import { apiRequest } from '@/lib/api-client';
import { formatBdtFromPaisa } from '@/lib/format';
import type { MaintenanceRecord, VehicleRecord } from '@/types/domain';

export function MaintenanceListView({
  canManage = false,
  detailBasePath,
}: {
  canManage?: boolean;
  detailBasePath?: string;
}) {
  const queryClient = useQueryClient();
  const { pushToast } = useToast();
  const [vehicleId, setVehicleId] = useState('');
  const [description, setDescription] = useState('');
  const [lockNow, setLockNow] = useState(true);
  const [releaseTarget, setReleaseTarget] = useState<MaintenanceRecord | null>(null);
  const [releaseNotes, setReleaseNotes] = useState('Passed post-service safety inspection');
  const [nextServiceOdoKm, setNextServiceOdoKm] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);

  const listQuery = useQuery({
    queryKey: ['maintenance'],
    queryFn: () => apiRequest<MaintenanceRecord[]>('/maintenance'),
  });
  const vehiclesQuery = useQuery({
    queryKey: ['vehicles'],
    queryFn: () => apiRequest<VehicleRecord[]>('/vehicles'),
    enabled: canManage,
  });

  async function invalidateAll() {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['maintenance'] }),
      queryClient.invalidateQueries({ queryKey: ['vehicles'] }),
      queryClient.invalidateQueries({ queryKey: ['eligible-vehicles'] }),
      queryClient.invalidateQueries({ queryKey: ['notifications'] }),
    ]);
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    try {
      await apiRequest('/maintenance', {
        method: 'POST',
        body: {
          vehicleId,
          type: 'ROUTINE',
          description,
          lockVehicleNow: lockNow,
        },
      });
      await invalidateAll();
      setDescription('');
      pushToast({ variant: 'success', title: 'Maintenance record created' });
    } catch (error) {
      pushToast({
        variant: 'error',
        title: 'Creation failed',
        description: error instanceof Error ? error.message : 'Error',
      });
    }
  }

  async function runStep(id: string, step: 'start' | 'complete') {
    setBusyId(id);
    try {
      await apiRequest(`/maintenance/${id}/${step}`, { method: 'POST' });
      await invalidateAll();
      pushToast({
        variant: 'success',
        title:
          step === 'start'
            ? 'Maintenance started — vehicle locked'
            : 'Repair marked complete — awaiting inspection release',
      });
    } catch (error) {
      pushToast({
        variant: 'error',
        title: 'Action failed',
        description: error instanceof Error ? error.message : 'Error',
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleRelease(e: React.FormEvent) {
    e.preventDefault();
    if (!releaseTarget) return;
    setBusyId(releaseTarget.id);
    try {
      await apiRequest(`/maintenance/${releaseTarget.id}/release-vehicle`, {
        method: 'POST',
        body: {
          releaseNotes,
          ...(nextServiceOdoKm.trim() ? { nextServiceOdoKm: Number(nextServiceOdoKm) } : {}),
        },
      });
      await invalidateAll();
      pushToast({
        variant: 'success',
        title: 'Vehicle cleared for road dispatch!',
        description: 'Dispatchers have been notified that this vehicle is ACTIVE again.',
      });
      setReleaseTarget(null);
      setNextServiceOdoKm('');
    } catch (error) {
      pushToast({
        variant: 'error',
        title: 'Release failed',
        description: error instanceof Error ? error.message : 'Error',
      });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Vehicle Maintenance"
        description="Completing a repair requires explicit inspection release before Dispatchers can assign the vehicle back on the road (FR-MNT-05)."
      />

      {canManage && (
        <Card>
          <h2 className="mb-4 font-display text-base font-semibold text-orbit-navy">
            Schedule / Log Maintenance
          </h2>
          <form onSubmit={(e) => void handleCreate(e)} className="grid gap-4 sm:grid-cols-4">
            <Field label="Vehicle">
              <Select required value={vehicleId} onChange={(e) => setVehicleId(e.target.value)}>
                <option value="">Select vehicle</option>
                {(vehiclesQuery.data?.data ?? []).map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name} ({v.regNo})
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Description" htmlFor="mnt-desc">
              <Input
                id="mnt-desc"
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brake service / inspection"
              />
            </Field>
            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={lockNow}
                  onChange={(e) => setLockNow(e.target.checked)}
                />
                Lock vehicle immediately
              </label>
            </div>
            <div className="flex items-end">
              <Button type="submit" className="w-full">
                Save Record
              </Button>
            </div>
          </form>
        </Card>
      )}

      {listQuery.isLoading && <PageSkeleton />}
      {listQuery.isError && (
        <ErrorState message={listQuery.error.message} onRetry={() => void listQuery.refetch()} />
      )}
      {listQuery.data && listQuery.data.data.length === 0 && (
        <EmptyState
          title="No maintenance records"
          description="Logged service tickets and inspection releases appear here."
        />
      )}
      {listQuery.data && listQuery.data.data.length > 0 && (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border-subtle bg-canvas text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-3">Vehicle</th>
                <th className="px-4 py-3">Work</th>
                <th className="px-4 py-3">Cost</th>
                <th className="px-4 py-3">State</th>
                <th className="px-4 py-3">Road Clearance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {listQuery.data.data.map((m) => (
                <tr key={m.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    {detailBasePath ? (
                      <Link
                        href={`${detailBasePath}/${m.id}`}
                        className="font-semibold text-orbit-navy hover:underline"
                      >
                        {m.vehicle?.name ?? m.vehicleId}
                      </Link>
                    ) : (
                      <span className="font-semibold">{m.vehicle?.name ?? m.vehicleId}</span>
                    )}
                    <div className="font-mono text-xs text-muted">{m.vehicle?.regNo}</div>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted">{m.description}</td>
                  <td className="px-4 py-3 font-mono text-xs">{formatBdtFromPaisa(m.costPaisa)}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={m.state} />
                  </td>
                  <td className="px-4 py-3">
                    {m.releasedAt ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-text">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Cleared for Road
                      </span>
                    ) : canManage && m.state === 'SCHEDULED' ? (
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={busyId === m.id}
                        onClick={() => void runStep(m.id, 'start')}
                      >
                        <Play className="h-3.5 w-3.5" />
                        Start &amp; Lock
                      </Button>
                    ) : canManage && m.state === 'IN_PROGRESS' ? (
                      <Button
                        size="sm"
                        variant="secondary"
                        disabled={busyId === m.id}
                        onClick={() => void runStep(m.id, 'complete')}
                      >
                        Mark Repair Done
                      </Button>
                    ) : canManage && m.state === 'COMPLETED' ? (
                      <Button
                        size="sm"
                        onClick={() => {
                          setReleaseTarget(m);
                          setReleaseNotes('Passed post-service safety inspection');
                          setNextServiceOdoKm(
                            m.vehicle ? String(m.vehicle.odometerKm + 10_000) : '',
                          );
                        }}
                      >
                        <ShieldCheck className="h-3.5 w-3.5" />
                        Approve &amp; Release
                      </Button>
                    ) : (
                      <span className="text-xs text-muted">Pending inspection</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {/* Inspection Release Modal */}
      {releaseTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="w-full max-w-md rounded-2xl border border-border-subtle bg-surface p-6 shadow-2xl">
            <h2 className="font-display text-lg font-bold text-orbit-navy">
              Authorize Road Clearance
            </h2>
            <p className="mt-1 text-xs text-muted">
              Vehicle: <strong>{releaseTarget.vehicle?.name}</strong> (
              {releaseTarget.vehicle?.regNo}) · Approving sets the vehicle ACTIVE and notifies
              Dispatchers immediately.
            </p>
            <form onSubmit={(e) => void handleRelease(e)} className="mt-5 space-y-4">
              <Field label="Inspection Release Notes">
                <Input
                  required
                  value={releaseNotes}
                  onChange={(e) => setReleaseNotes(e.target.value)}
                />
              </Field>
              <Field
                label="Next Service Odometer (km)"
                hint="Clears overdue 'Service due' warning on the vehicle"
              >
                <Input
                  type="number"
                  min={1}
                  value={nextServiceOdoKm}
                  onChange={(e) => setNextServiceOdoKm(e.target.value)}
                  className="font-mono"
                />
              </Field>
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setReleaseTarget(null)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={busyId === releaseTarget.id}>
                  {busyId === releaseTarget.id ? 'Releasing...' : 'Approve & Release to Road'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
