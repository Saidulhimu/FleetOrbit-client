'use client';

import { useQuery } from '@tanstack/react-query';
import { Card } from '@/components/ui/primitives';
import { EmptyState, ErrorState, PageSkeleton } from '@/components/ui/states';
import { PageHeader } from '@/components/ui/telemetry';
import { apiRequest } from '@/lib/api-client';
import { formatDateTime } from '@/lib/utils';

interface AuditRow {
  id: string;
  action: string;
  resourceType: string;
  resourceId: string;
  reason: string | null;
  createdAt: string;
  actor: { name: string; role: string };
}

export default function AdminAuditLogsPage() {
  const query = useQuery({
    queryKey: ['audit-logs'],
    queryFn: () => apiRequest<AuditRow[]>('/audit-logs'),
  });
  return (
    <div className="space-y-5">
      <PageHeader title="Security & Audit Logs" description="Append-only trail of staff provisioning, overrides, state changes, and financial events." />
      {query.isLoading && <PageSkeleton />}
      {query.isError && <ErrorState message={query.error.message} onRetry={() => void query.refetch()} />}
      {query.data && query.data.data.length === 0 && <EmptyState title="No audit events yet" description="Privileged actions appear automatically." />}
      {query.data && query.data.data.length > 0 && (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border-subtle bg-canvas text-xs uppercase text-muted">
              <tr><th className="px-4 py-3">Time</th><th className="px-4 py-3">Action</th><th className="px-4 py-3">Actor</th><th className="px-4 py-3">Resource</th><th className="px-4 py-3">Reason</th></tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {query.data.data.map((row) => (
                <tr key={row.id}>
                  <td className="px-4 py-3 font-mono text-xs text-muted">{formatDateTime(row.createdAt)}</td>
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-orbit-navy">{row.action}</td>
                  <td className="px-4 py-3 text-xs">{row.actor.name} ({row.actor.role})</td>
                  <td className="px-4 py-3 font-mono text-xs">{row.resourceType}:{row.resourceId.slice(0, 8)}</td>
                  <td className="px-4 py-3 text-xs text-muted">{row.reason ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
