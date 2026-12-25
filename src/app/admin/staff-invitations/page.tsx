'use client';

import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Button, Card, Field, Input, Select } from '@/components/ui/primitives';
import { ErrorState, PageSkeleton } from '@/components/ui/states';
import { PageHeader } from '@/components/ui/telemetry';
import { useToast } from '@/components/ui/toast';
import { apiRequest } from '@/lib/api-client';
import { formatDateTime } from '@/lib/utils';

interface InvitationRow {
  id: string;
  name: string;
  email: string;
  role: string;
  expiresAt: string;
  acceptedAt: string | null;
}

export default function AdminStaffInvitationsPage() {
  const queryClient = useQueryClient();
  const { pushToast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('DISPATCHER');
  const [devToken, setDevToken] = useState<string | null>(null);

  const query = useQuery({
    queryKey: ['staff-invitations'],
    queryFn: () => apiRequest<InvitationRow[]>('/users/invitations'),
  });

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    try {
      const res = await apiRequest<{ devToken?: string }>('/users/invitations', {
        method: 'POST',
        body: { name, email, role },
      });
      setDevToken(res.data.devToken ?? null);
      setName('');
      setEmail('');
      await queryClient.invalidateQueries({ queryKey: ['staff-invitations'] });
      pushToast({ variant: 'success', title: 'Staff invitation created' });
    } catch (error) {
      pushToast({ variant: 'error', title: 'Invite failed', description: error instanceof Error ? error.message : 'Error' });
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Staff Invitations" description="Provision Dispatcher, Fleet Manager, Driver, or Admin accounts via expiring single-use tokens." />
      <Card>
        <form onSubmit={(e) => void handleInvite(e)} className="grid gap-4 sm:grid-cols-4">
          <Field label="Full Name"><Input required value={name} onChange={(e) => setName(e.target.value)} /></Field>
          <Field label="Email"><Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
          <Field label="Role">
            <Select value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="DISPATCHER">Dispatcher</option>
              <option value="FLEET_MANAGER">Fleet Manager</option>
              <option value="DRIVER">Driver</option>
              <option value="ADMIN">Admin</option>
            </Select>
          </Field>
          <div className="flex items-end"><Button type="submit" className="w-full">Send Invite</Button></div>
        </form>
        {devToken && (
          <p className="mt-4 break-all rounded bg-amber-50 p-3 font-mono text-xs text-status-warning">
            Dev activation token (share with invited staff for /invite/accept): {devToken}
          </p>
        )}
      </Card>
      {query.isLoading && <PageSkeleton />}
      {query.isError && <ErrorState message={query.error.message} />}
      {query.data && (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border-subtle bg-canvas text-xs uppercase text-muted">
              <tr><th className="px-4 py-3">Name</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Expires</th><th className="px-4 py-3">State</th></tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {query.data.data.map((inv) => (
                <tr key={inv.id}>
                  <td className="px-4 py-3"><div className="font-medium">{inv.name}</div><div className="font-mono text-xs text-muted">{inv.email}</div></td>
                  <td className="px-4 py-3 font-mono text-xs">{inv.role}</td>
                  <td className="px-4 py-3 font-mono text-xs">{formatDateTime(inv.expiresAt)}</td>
                  <td className="px-4 py-3 text-xs">{inv.acceptedAt ? 'Accepted' : 'Pending'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
