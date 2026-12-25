'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { Card } from '@/components/ui/primitives';
import { ErrorState, PageSkeleton } from '@/components/ui/states';
import { PageHeader } from '@/components/ui/telemetry';
import { apiRequest } from '@/lib/api-client';
import { formatDateTime } from '@/lib/utils';
import { ROLE_LABELS, type AuthUser } from '@/types/domain';

export default function AdminUserDetailPage() {
  const { id } = useParams<{ id: string }>();
  const query = useQuery({
    queryKey: ['admin-user', id],
    queryFn: () => apiRequest<AuthUser>(`/users/${id}`),
  });
  if (query.isLoading) return <PageSkeleton />;
  if (query.isError) return <ErrorState message={query.error.message} onRetry={() => void query.refetch()} />;
  const u = query.data?.data;
  if (!u) return null;
  return (
    <div className="space-y-5">
      <PageHeader title={u.name} description={u.email} actions={<Link href="/admin/users" className="rounded-md border border-border-subtle bg-surface px-3 py-2 text-xs">Back</Link>} />
      <Card className="grid gap-4 text-sm sm:grid-cols-2">
        <div><p className="text-xs text-muted">Role</p><p className="font-semibold">{ROLE_LABELS[u.role]}</p></div>
        <div><p className="text-xs text-muted">Status</p><p className="font-semibold">{u.isActive ? 'Active' : 'Suspended'}</p></div>
        <div><p className="text-xs text-muted">Phone</p><p className="font-mono text-xs">{u.phone ?? '—'}</p></div>
        <div><p className="text-xs text-muted">Created</p><p className="font-mono text-xs">{formatDateTime(u.createdAt)}</p></div>
      </Card>
    </div>
  );
}
