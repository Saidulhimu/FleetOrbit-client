'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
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

  const listQuery = useQuery({
    queryKey: ['maintenance'],
    queryFn: () => apiRequest<MaintenanceRecord[]>('/maintenance'),
  });
  const vehiclesQuery = useQuery({
    queryKey: ['vehicles'],
    queryFn: () => apiRequest<VehicleRecord[]>('/vehicles'),
    enabled: canManage,
  });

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
      await queryClient.invalidateQueries({ queryKey: ['maintenance'] });
      await queryClient.invalidateQueries({ queryKey: ['vehicles'] });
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

  return (
    <div className="space-y-6">
      <PageHeader
        title="Vehicle Maintenance"
        description="Completion does not auto-release a vehicle — inspection release is required (FR-MNT-05)."
      />

      {canManage && (
        <Card>
          <h2 className="mb-4 font-display text-base font-semibold text-orbit-navy">Schedule / Log Maintenance</h2>
          <form onSubmit={(e) => void handleCreate(e)} className="grid gap-4 sm:grid-cols-4">
            <Field label="Vehicle">
              <Select required value={vehicleId} onChange={(e) => setVehicleId(e.target.value)}>
                <option value="">Select vehicle</option>
                {(vehiclesQuery.data?.data ?? []).map((v) => (
                  <option key={v.id} value={v.id}>{v.name} ({v.regNo})</option>
                ))}
              </Select>
            </Field>
            <Field label="Description" htmlFor="mnt-desc">
              <Input id="mnt-desc" required value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Brake service / inspection" />
            </Field>
            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={lockNow} onChange={(e) => setLockNow(e.target.checked)} />
                Lock vehicle immediately
              </label>
            </div>
            <div className="flex items-end">
              <Button type="submit" className="w-full">Save Record</Button>
            </div>
          </form>
        </Card>
      )}

      {listQuery.isLoading && <PageSkeleton />}
      {listQuery.isError && <ErrorState message={listQuery.error.message} onRetry={() => void listQuery.refetch()} />}
      {listQuery.data && listQuery.data.data.length === 0 && (
        <EmptyState title="No maintenance records" description="Logged service tickets and inspection releases appear here." />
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
                <th className="px-4 py-3">Release</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {listQuery.data.data.map((m) => (
                <tr key={m.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    {detailBasePath ? (
                      <Link href={`${detailBasePath}/${m.id}`} className="font-semibold text-orbit-navy hover:underline">
                        {m.vehicle?.name ?? m.vehicleId}
                      </Link>
                    ) : (
                      <span className="font-semibold">{m.vehicle?.name ?? m.vehicleId}</span>
                    )}
                    <div className="font-mono text-xs text-muted">{m.vehicle?.regNo}</div>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted">{m.description}</td>
                  <td className="px-4 py-3 font-mono text-xs">{formatBdtFromPaisa(m.costPaisa)}</td>
                  <td className="px-4 py-3"><StatusBadge status={m.state} /></td>
                  <td className="px-4 py-3 text-xs text-muted">{m.releasedAt ? 'Released' : 'Pending inspection'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
