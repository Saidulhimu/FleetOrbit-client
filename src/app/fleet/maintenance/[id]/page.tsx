'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Button, Card, Field, Input } from '@/components/ui/primitives';
import { ErrorState, PageSkeleton } from '@/components/ui/states';
import { StatusBadge } from '@/components/ui/status-badge';
import { PageHeader } from '@/components/ui/telemetry';
import { useToast } from '@/components/ui/toast';
import { getErrorMessage } from '@/lib/errors';
import { formatBdtFromPaisa } from '@/lib/format';
import { queryKeys } from '@/lib/query-keys';
import { maintenanceService } from '@/services';

export default function FleetMaintenanceDetailPage() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const { pushToast } = useToast();
  const [releaseNotes, setReleaseNotes] = useState('Passed post-service safety inspection');
  const [nextServiceOdoKm, setNextServiceOdoKm] = useState('');

  const query = useQuery({
    queryKey: queryKeys.maintenance.detail(id),
    queryFn: () => maintenanceService.getById(id),
  });

  async function action(
    path: 'start' | 'complete' | 'release-vehicle',
    body?: { releaseNotes: string; nextServiceOdoKm?: number },
  ) {
    try {
      if (path === 'start') {
        await maintenanceService.start(id);
      } else if (path === 'complete') {
        await maintenanceService.complete(id);
      } else if (body) {
        await maintenanceService.releaseVehicle(id, body);
      }
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.maintenance.detail(id) }),
        queryClient.invalidateQueries({ queryKey: queryKeys.maintenance.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.vehicles.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.vehicles.eligibleAll }),
        queryClient.invalidateQueries({ queryKey: queryKeys.notifications.all }),
      ]);
      pushToast({
        variant: 'success',
        title:
          path === 'release-vehicle'
            ? 'Vehicle cleared for road & Dispatchers notified!'
            : `Maintenance updated (${path})`,
      });
    } catch (error) {
      pushToast({
        variant: 'error',
        title: 'Action failed',
        description: getErrorMessage(error),
      });
    }
  }

  if (query.isLoading) return <PageSkeleton />;
  if (query.isError) return <ErrorState message={query.error.message} />;
  const m = query.data?.data;
  if (!m) return null;

  return (
    <div className="space-y-5">
      <PageHeader title={m.vehicle?.name ?? m.vehicleId} description={m.description} actions={<div className="flex gap-2"><StatusBadge status={m.state} /><Link href="/fleet/maintenance" className="rounded-md border border-border-subtle bg-surface px-3 py-2 text-xs">Back</Link></div>} />
      <Card className="space-y-4">
        <p className="font-mono text-sm">Cost: {formatBdtFromPaisa(m.costPaisa)}</p>
        <div className="flex flex-wrap gap-2">
          {m.state === 'SCHEDULED' && <Button onClick={() => void action('start')}>Start &amp; Lock Vehicle</Button>}
          {m.state === 'IN_PROGRESS' && <Button variant="secondary" onClick={() => void action('complete')}>Mark Completed</Button>}
        </div>
        {m.state === 'COMPLETED' && !m.releasedAt && (
          <div className="border-t border-border-subtle pt-4 space-y-3">
            <Field label="Inspection Release Notes">
              <Input value={releaseNotes} onChange={(e) => setReleaseNotes(e.target.value)} />
            </Field>
            <Field label="Next Service Odometer (km)" hint="Optional — clears overdue Service due label">
              <Input
                type="number"
                min={1}
                placeholder={m.vehicle ? String(m.vehicle.odometerKm + 10_000) : '78000'}
                value={nextServiceOdoKm}
                onChange={(e) => setNextServiceOdoKm(e.target.value)}
                className="font-mono"
              />
            </Field>
            <Button
              onClick={() =>
                void action('release-vehicle', {
                  releaseNotes,
                  ...(nextServiceOdoKm.trim() ? { nextServiceOdoKm: Number(nextServiceOdoKm) } : {}),
                })
              }
            >
              Authorize Inspection &amp; Release to Road
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
}
