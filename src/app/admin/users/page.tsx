'use client';

import Link from 'next/link';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Button, Card } from '@/components/ui/primitives';
import { ErrorState, PageSkeleton } from '@/components/ui/states';
import { PageHeader } from '@/components/ui/telemetry';
import { useToast } from '@/components/ui/toast';
import { apiRequest } from '@/lib/api-client';
import { getErrorMessage } from '@/lib/errors';
import { queryKeys } from '@/lib/query-keys';
import { ROLE_LABELS, type AuthUser } from '@/types/domain';

export default function AdminUsersPage() {
  const queryClient = useQueryClient();
  const { pushToast } = useToast();
  const query = useQuery({
    queryKey: ['admin-users'],
    queryFn: () => apiRequest<AuthUser[]>('/users'),
  });

  async function toggleStatus(user: AuthUser) {
    try {
      await apiRequest(`/users/${user.id}/status`, {
        method: 'PATCH',
        body: { isActive: !user.isActive, reason: user.isActive ? 'Suspended by admin' : 'Reactivated by admin' },
      });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['admin-users'] }),
        queryClient.invalidateQueries({ queryKey: queryKeys.drivers.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.drivers.eligibleAll }),
      ]);
      pushToast({ variant: 'success', title: `Updated ${user.email}` });
    } catch (error) {
      pushToast({ variant: 'error', title: 'Update failed', description: getErrorMessage(error) });
    }
  }

  if (query.isLoading) return <PageSkeleton />;
  if (query.isError) return <ErrorState message={query.error.message} onRetry={() => void query.refetch()} />;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Users & Staff"
        description="Manage customer and internal staff accounts."
        actions={<Link href="/admin/staff-invitations" className="rounded-md bg-signal-orange px-4 py-2 text-sm font-medium text-white">Invite Staff</Link>}
      />
      <Card className="overflow-x-auto p-0">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border-subtle bg-canvas text-xs uppercase text-muted">
            <tr>
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {(query.data?.data ?? []).map((u) => (
              <tr key={u.id}>
                <td className="px-4 py-3">
                  <Link href={`/admin/users/${u.id}`} className="font-semibold text-orbit-navy hover:underline">{u.name}</Link>
                  <div className="font-mono text-xs text-muted">{u.email}</div>
                </td>
                <td className="px-4 py-3 font-mono text-xs">{ROLE_LABELS[u.role]}</td>
                <td className="px-4 py-3 text-xs">{u.isActive ? 'Active' : 'Suspended'}</td>
                <td className="px-4 py-3">
                  <Button size="sm" variant="outline" onClick={() => void toggleStatus(u)}>
                    {u.isActive ? 'Suspend' : 'Activate'}
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
