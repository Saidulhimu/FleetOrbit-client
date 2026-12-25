'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Card } from '@/components/ui/primitives';
import { EmptyState, ErrorState, PageSkeleton } from '@/components/ui/states';
import { StatusBadge } from '@/components/ui/status-badge';
import { PageHeader } from '@/components/ui/telemetry';
import { apiRequest } from '@/lib/api-client';
import { formatDate } from '@/lib/utils';
import type { DriverRecord } from '@/types/domain';

export function DriversListView({
  canManage = false,
  newHref,
  detailBasePath,
}: {
  canManage?: boolean;
  newHref?: string;
  detailBasePath?: string;
}) {
  const query = useQuery({
    queryKey: ['drivers'],
    queryFn: () => apiRequest<DriverRecord[]>('/drivers'),
  });

  return (
    <div className="space-y-5">
      <PageHeader
        title="Driver Registry"
        description="Licence validity, class compatibility, duty state, and active trip status."
        actions={
          canManage && newHref ? (
            <Link href={newHref} className="rounded-md bg-signal-orange px-4 py-2 text-sm font-medium text-white hover:bg-signal-orange-hover">
              Add Driver Profile
            </Link>
          ) : undefined
        }
      />

      {query.isLoading && <PageSkeleton />}
      {query.isError && <ErrorState message={query.error.message} onRetry={() => void query.refetch()} />}
      {query.data && query.data.data.length === 0 && (
        <EmptyState title="No driver profiles yet" description="Create driver profiles linked to invited DRIVER accounts." />
      )}

      {query.data && query.data.data.length > 0 && (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border-subtle bg-canvas text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-3">Driver</th>
                <th className="px-4 py-3">Licence</th>
                <th className="px-4 py-3">Expiry</th>
                <th className="px-4 py-3">Duty State</th>
                <th className="px-4 py-3">Active Trip</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {query.data.data.map((driver) => (
                <tr key={driver.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    {detailBasePath ? (
                      <Link href={`${detailBasePath}/${driver.id}`} className="font-semibold text-orbit-navy hover:underline">
                        {driver.user.name}
                      </Link>
                    ) : (
                      <span className="font-semibold text-orbit-navy">{driver.user.name}</span>
                    )}
                    <div className="font-mono text-xs text-muted">{driver.user.email}</div>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs">
                    {driver.licenceNo} ({driver.licenceClass})
                  </td>
                  <td className="px-4 py-3 font-mono text-xs">
                    {formatDate(driver.licenceExpiry)}
                    {driver.licenceExpired && (
                      <div className="font-sans text-[11px] font-semibold text-status-danger">EXPIRED</div>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={driver.dutyState} />
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-muted">
                    {driver.activeTrip ? driver.activeTrip.code : 'Available'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
