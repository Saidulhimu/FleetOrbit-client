'use client';

import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, Copy, MailCheck, RefreshCw, Trash2 } from 'lucide-react';
import { Button, Card, Field, Input, Select } from '@/components/ui/primitives';
import { ErrorState, PageSkeleton } from '@/components/ui/states';
import { PageHeader } from '@/components/ui/telemetry';
import { useToast } from '@/components/ui/toast';
import { apiRequest } from '@/lib/api-client';
import { getErrorMessage } from '@/lib/errors';
import { formatDateTime } from '@/lib/utils';

interface InvitationRow {
  id: string;
  name: string;
  email: string;
  role: string;
  expiresAt: string;
  acceptedAt: string | null;
}

interface InviteResult {
  inviteUrl: string;
  emailSent: boolean;
  emailError?: string;
}

export default function AdminStaffInvitationsPage() {
  const queryClient = useQueryClient();
  const { pushToast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('DISPATCHER');
  const [lastInvite, setLastInvite] = useState<(InviteResult & { email: string }) | null>(null);
  const [copied, setCopied] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const query = useQuery({
    queryKey: ['staff-invitations'],
    queryFn: () => apiRequest<InvitationRow[]>('/users/invitations'),
  });

  async function copyInviteUrl(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
      pushToast({ variant: 'success', title: 'Invite link copied to clipboard' });
    } catch {
      pushToast({ variant: 'error', title: 'Could not copy automatically — copy manually.' });
    }
  }

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    const targetEmail = email;
    setBusyId('create');
    try {
      const res = await apiRequest<InviteResult>('/users/invitations', {
        method: 'POST',
        body: { name, email, role },
      });
      setLastInvite({ ...res.data, email: targetEmail });
      setCopied(false);
      setName('');
      setEmail('');
      await queryClient.invalidateQueries({ queryKey: ['staff-invitations'] });
      pushToast({
        variant: 'success',
        title: res.data.emailSent
          ? 'Invitation email sent!'
          : 'Invitation created — share the link below',
      });
    } catch (error) {
      pushToast({
        variant: 'error',
        title: 'Invite failed',
        description: getErrorMessage(error, 'Could not create invitation.'),
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleResend(inv: InvitationRow) {
    setBusyId(inv.id);
    try {
      const res = await apiRequest<InviteResult>(`/users/invitations/${inv.id}/resend`, {
        method: 'POST',
      });
      setLastInvite({ ...res.data, email: inv.email });
      setCopied(false);
      await queryClient.invalidateQueries({ queryKey: ['staff-invitations'] });
      pushToast({
        variant: 'success',
        title: res.data.emailSent ? `Invite re-sent to ${inv.email}` : 'New invite link generated',
      });
    } catch (error) {
      pushToast({
        variant: 'error',
        title: 'Resend failed',
        description: getErrorMessage(error),
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleRevoke(inv: InvitationRow) {
    setBusyId(inv.id);
    try {
      await apiRequest(`/users/invitations/${inv.id}`, { method: 'DELETE' });
      await queryClient.invalidateQueries({ queryKey: ['staff-invitations'] });
      pushToast({ variant: 'info', title: `Revoked invite for ${inv.email}` });
    } catch (error) {
      pushToast({
        variant: 'error',
        title: 'Revoke failed',
        description: getErrorMessage(error),
      });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Staff Invitations"
        description="Provision Dispatcher, Fleet Manager, Driver, or Admin accounts via expiring single-use links."
      />

      <Card>
        <form onSubmit={(e) => void handleInvite(e)} className="grid gap-4 sm:grid-cols-4">
          <Field label="Full Name">
            <Input required value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
          <Field label="Email">
            <Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </Field>
          <Field label="Role">
            <Select value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="DISPATCHER">Dispatcher</option>
              <option value="FLEET_MANAGER">Fleet Manager</option>
              <option value="DRIVER">Driver</option>
              <option value="ADMIN">Admin</option>
            </Select>
          </Field>
          <div className="flex items-end">
            <Button type="submit" className="w-full" disabled={busyId === 'create'}>
              {busyId === 'create' ? 'Sending...' : 'Send Invite'}
            </Button>
          </div>
        </form>

        {lastInvite && (
          <div
            className={`mt-4 space-y-2 rounded-xl border p-4 text-xs ${
              lastInvite.emailSent
                ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
                : 'border-amber-200 bg-amber-50 text-amber-950'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="inline-flex items-center gap-1.5 font-semibold">
                <MailCheck className="h-4 w-4" />
                {lastInvite.emailSent
                  ? `Email sent to ${lastInvite.email}. You can also copy the single-use link:`
                  : `Invite created for ${lastInvite.email} (email skipped: ${lastInvite.emailError ?? 'not configured'}). Share this link manually:`}
              </p>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => void copyInviteUrl(lastInvite.inviteUrl)}
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied' : 'Copy Link'}
              </Button>
            </div>
            <p className="break-all rounded bg-white/80 p-2 font-mono text-[11px] text-orbit-navy">
              {lastInvite.inviteUrl}
            </p>
          </div>
        )}
      </Card>

      {query.isLoading && <PageSkeleton />}
      {query.isError && <ErrorState message={query.error.message} onRetry={() => void query.refetch()} />}
      {query.data && (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border-subtle bg-canvas text-xs uppercase text-muted">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Expires</th>
                <th className="px-4 py-3">State</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {query.data.data.map((inv) => (
                <tr key={inv.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <div className="font-medium text-orbit-navy">{inv.name}</div>
                    <div className="font-mono text-xs text-muted">{inv.email}</div>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs">{inv.role}</td>
                  <td className="px-4 py-3 font-mono text-xs">{formatDateTime(inv.expiresAt)}</td>
                  <td className="px-4 py-3 text-xs">
                    {inv.acceptedAt ? (
                      <span className="font-semibold text-emerald-text">Accepted</span>
                    ) : (
                      <span className="font-semibold text-status-warning">Pending</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {!inv.acceptedAt && (
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={busyId === inv.id}
                          onClick={() => void handleResend(inv)}
                        >
                          <RefreshCw className="h-3.5 w-3.5" />
                          Resend
                        </Button>
                        <Button
                          size="sm"
                          variant="danger"
                          disabled={busyId === inv.id}
                          onClick={() => void handleRevoke(inv)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Revoke
                        </Button>
                      </div>
                    )}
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
