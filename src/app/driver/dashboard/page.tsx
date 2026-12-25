'use client';

import Link from 'next/link';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Button, Card } from '@/components/ui/primitives';
import { EmptyState, ErrorState, PageSkeleton } from '@/components/ui/states';
import { StatusBadge } from '@/components/ui/status-badge';
import { PageHeader } from '@/components/ui/telemetry';
import { useToast } from '@/components/ui/toast';
import { apiRequest } from '@/lib/api-client';
import type { TripRecord } from '@/types/domain';

export default function DriverDashboardPage() {
  const queryClient = useQueryClient();
  const { pushToast } = useToast();
  const query = useQuery({
    queryKey: ['driver-trips'],
    queryFn: () => apiRequest<TripRecord[]>('/trips'),
  });

  async function respond(tripId: string, action: 'accept' | 'decline') {
    try {
      await apiRequest(`/trips/${tripId}/${action}`, {
        method: 'POST',
        body: action === 'decline' ? { reason: 'Driver unavailable for this window' } : undefined,
      });
      await queryClient.invalidateQueries({ queryKey: ['driver-trips'] });
      pushToast({ variant: 'success', title: `Trip ${action}ed` });
    } catch (error) {
      pushToast({ variant: 'error', title: 'Action failed', description: error instanceof Error ? error.message : 'Error' });
    }
  }

  if (query.isLoading) return <PageSkeleton />;
  if (query.isError) return <ErrorState message={query.error.message} onRetry={() => void query.refetch()} />;

  const active = (query.data?.data ?? []).find((t) =>
    ['ASSIGNED', 'ACCEPTED', 'IN_PROGRESS', 'PAUSED'].includes(t.status),
  );

  return (
    <div className="mx-auto max-w-xl space-y-5">
      <PageHeader title="Driver Home" description="Your current assignment and next action." />
      {!active ? (
        <EmptyState title="No active assignment" description="New trips assigned by dispatch will appear here." />
      ) : (
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="font-mono text-lg font-bold text-orbit-navy">{active.code}</p>
            <StatusBadge status={active.status} />
          </div>
          <p className="text-sm text-muted">
            {active.vehicle ? `${active.vehicle.name} (${active.vehicle.regNo})` : 'Vehicle pending'} ·{' '}
            {active.shipments?.length ?? 0} shipment(s)
          </p>
          {active.status === 'ASSIGNED' ? (
            <div className="grid grid-cols-2 gap-3">
              <Button size="lg" onClick={() => void respond(active.id, 'accept')}>Accept Trip</Button>
              <Button size="lg" variant="outline" onClick={() => void respond(active.id, 'decline')}>Decline</Button>
            </div>
          ) : (
            <Link
              href="/driver/active-trip"
              className="flex h-12 w-full items-center justify-center rounded-md bg-electric-blue text-base font-semibold text-white hover:bg-electric-blue-hover"
            >
              Open Active Trip
            </Link>
          )}
        </Card>
      )}
    </div>
  );
}
