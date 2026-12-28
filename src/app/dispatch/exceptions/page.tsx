'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Button, Card } from '@/components/ui/primitives';
import { EmptyState, ErrorState, PageSkeleton } from '@/components/ui/states';
import { StatusBadge } from '@/components/ui/status-badge';
import { PageHeader } from '@/components/ui/telemetry';
import { useToast } from '@/components/ui/toast';
import { apiRequest } from '@/lib/api-client';
import { getErrorMessage } from '@/lib/errors';
import { formatDateTime } from '@/lib/utils';

interface ExceptionRow {
  id: string;
  type: string;
  status: string;
  description: string;
  createdAt: string;
  trip?: { code: string } | null;
  shipment?: { trackingCode: string } | null;
  reportedBy: { name: string };
}

export default function DispatchExceptionsPage() {
  const queryClient = useQueryClient();
  const { pushToast } = useToast();
  const query = useQuery({
    queryKey: ['exceptions'],
    queryFn: () => apiRequest<ExceptionRow[]>('/exceptions'),
  });

  async function resolve(id: string) {
    try {
      await apiRequest(`/exceptions/${id}`, {
        method: 'PATCH',
        body: { status: 'RESOLVED', resolution: 'Reviewed and resolved by dispatch' },
      });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['exceptions'] }),
        queryClient.invalidateQueries({ queryKey: ['reports-overview'] }),
      ]);
      pushToast({ variant: 'success', title: 'Exception resolved' });
    } catch (error) {
      pushToast({ variant: 'error', title: 'Failed', description: getErrorMessage(error) });
    }
  }

  return (
    <div className="space-y-5">
      <PageHeader title="Operational Exceptions" description="Breakdowns, delays, and failed-delivery alerts reported from the field." />
      {query.isLoading && <PageSkeleton />}
      {query.isError && <ErrorState message={query.error.message} onRetry={() => void query.refetch()} />}
      {query.data && query.data.data.length === 0 && <EmptyState title="No exceptions" description="Open field issues will appear here." />}
      <div className="space-y-3">
        {(query.data?.data ?? []).map((ex) => (
          <Card key={ex.id} className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <StatusBadge status={ex.status} />
                <span className="font-mono text-xs font-bold text-orbit-navy">{ex.type}</span>
              </div>
              <p className="mt-1 text-sm">{ex.description}</p>
              <p className="mt-0.5 font-mono text-xs text-muted">
                Reported by {ex.reportedBy.name} · {formatDateTime(ex.createdAt)}
              </p>
            </div>
            {ex.status !== 'RESOLVED' && (
              <Button size="sm" variant="secondary" onClick={() => void resolve(ex.id)}>Mark Resolved</Button>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}
