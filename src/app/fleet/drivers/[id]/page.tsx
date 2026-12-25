'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { Card } from '@/components/ui/primitives';
import { ErrorState, PageSkeleton } from '@/components/ui/states';
import { StatusBadge } from '@/components/ui/status-badge';
import { PageHeader } from '@/components/ui/telemetry';
import { apiRequest } from '@/lib/api-client';
import { formatDate } from '@/lib/utils';
import type { DriverRecord } from '@/types/domain';

export default function FleetDriverDetailPage() {
  const { id } = useParams<{ id: string }>();
  const query = useQuery({
    queryKey: ['driver', id],
    queryFn: () => apiRequest<DriverRecord>(`/drivers/${id}`),
  });
  if (query.isLoading) return <PageSkeleton />;
  if (query.isError) return <ErrorState message={query.error.message} />;
  const d = query.data?.data;
  if (!d) return null;
  return (
    <div className="space-y-5">
      <PageHeader title={d.user.name} description={d.user.email} actions={<div className="flex gap-2"><StatusBadge status={d.dutyState} /><Link href="/fleet/drivers" className="rounded-md border border-border-subtle bg-surface px-3 py-2 text-xs">Back</Link></div>} />
      <Card className="grid gap-4 text-sm sm:grid-cols-3">
        <div><p className="text-xs text-muted">Licence No</p><p className="font-mono font-semibold">{d.licenceNo}</p></div>
        <div><p className="text-xs text-muted">Class</p><p className="font-mono font-semibold">{d.licenceClass}</p></div>
        <div><p className="text-xs text-muted">Expiry</p><p className="font-mono font-semibold">{formatDate(d.licenceExpiry)}</p></div>
      </Card>
    </div>
  );
}
