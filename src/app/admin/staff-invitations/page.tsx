'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, Copy, Info, MailCheck, RefreshCw, Trash2 } from 'lucide-react';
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

const ROLE_OPTIONS = [
  {
    value: 'DISPATCHER',
    label: 'Dispatcher',
    hint: 'Manages bookings, assigns vehicles & drivers, and monitors active routes.',
  },
  {
    value: 'FLEET_MANAGER',
    label: 'Fleet Manager',
    hint: 'Handles vehicles, maintenance road-releases, and driver licence renewals.',
  },
  {
    value: 'DRIVER',
    label: 'Driver',
    hint: 'After activation, add their licence details under Drivers to enable trip assignments.',
  },
] as const;

const ROLE_DISPLAY: Record<string, string> = {
  DISPATCHER: 'Dispatcher',
  FLEET_MANAGER: 'Fleet Manager',
  DRIVER: 'Driver',
  ADMIN: 'Admin',
};

export default function AdminStaffInvitationsPage() {
  const queryClient = useQueryClient();
  const { pushToast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<string>('DISPATCHER');
  const [lastInvite, setLastInvite] = useState<(InviteResult & { email: string }) | null>(null);
  const [copied, setCopied] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const query = useQuery({
    queryKey: ['staff-invitations'],
    queryFn: () => apiRequest<InvitationRow[]>('/users/invitations'),
  });

  const selectedRoleInfo = ROLE_OPTIONS.find((item) => item.value === role) ?? ROLE_OPTIONS[0];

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
          ? 'Invitation email sent'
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
    <div className="space-y-5">
      <PageHeader
        title="Staff Invitations"
        description="Invite Dispatchers, Fleet Managers, or Drivers via expiring single-use links."
      />

      {/* Invite Form + Clear Password/Activation Explanation */}
      <Card className="space-y-4">
        <form onSubmit={(e) => void handleInvite(e)} className="grid gap-3.5 sm:grid-cols-4">
          <Field label="Full Name" htmlFor="invite-name">
            <Input
              id="invite-name"
              required
              placeholder="e.g. Hasan Mahmud"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </Field>
          <Field label="Email" htmlFor="invite-email">
            <Input
              id="invite-email"
              type="email"
              required
              placeholder="staff@fleetorbit.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </Field>
          <Field label="Role" htmlFor="invite-role">
            <Select id="invite-role" value={role} onChange={(e) => setRole(e.target.value)}>
              {ROLE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </Select>
          </Field>
          <div className="flex items-end">
            <Button type="submit" className="w-full" disabled={busyId === 'create'}>
              {busyId === 'create' ? 'Sending...' : 'Send Invite'}
            </Button>
          </div>
        </form>

        {/* Quiet role hint & password note */}
        <div className="flex flex-wrap items-start justify-between gap-3 rounded-lg border border-slate-200/80 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600">
          <p className="inline-flex items-start gap-2">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
            <span>
              <strong className="font-semibold text-orbit-navy">No password needed here:</strong>{' '}
              the invited person sets their own password when opening the single-use email link
              (valid 48h). {selectedRoleInfo.hint}
            </span>
          </p>
          {role === 'DRIVER' && (
            <Link
              href="/admin/drivers"
              className="shrink-0 font-medium text-electric-blue hover:underline"
            >
              Manage Drivers →
            </Link>
          )}
        </div>

        {/* Compact 3-step onboarding flow */}
        <div className="grid gap-2 border-t border-slate-100 pt-3 text-[11px] text-slate-500 sm:grid-cols-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-200/80 text-[10px] font-semibold text-orbit-navy">
              1
            </span>
            <span>Admin sends invite link by email</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-200/80 text-[10px] font-semibold text-orbit-navy">
              2
            </span>
            <span>Staff enters phone &amp; sets password</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-200/80 text-[10px] font-semibold text-orbit-navy">
              3
            </span>
            <span>Account activates with assigned role</span>
          </div>
        </div>

        {lastInvite && (
          <div
            className={`space-y-2 rounded-lg border p-3.5 text-xs ${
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
                  : `Invite created for ${lastInvite.email} (email skipped: ${lastInvite.emailError ?? 'not configured'}). Share this link directly:`}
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
            <p className="break-all rounded border border-black/5 bg-white/85 px-2.5 py-2 font-mono text-[11px] text-orbit-navy">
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
            <thead className="border-b border-border-subtle bg-canvas text-[11px] font-semibold uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-3">Staff Member</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Expires</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {query.data.data.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-xs text-muted">
                    No staff invitations yet. Use the form above to invite a Dispatcher, Fleet
                    Manager, or Driver.
                  </td>
                </tr>
              ) : (
                query.data.data.map((inv) => {
                  const expired = !inv.acceptedAt && new Date(inv.expiresAt).getTime() <= Date.now();
                  return (
                    <tr key={inv.id} className="hover:bg-slate-50/80">
                      <td className="px-4 py-3">
                        <div className="font-medium text-orbit-navy">{inv.name}</div>
                        <div className="font-mono text-xs text-muted">{inv.email}</div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-700">
                          {ROLE_DISPLAY[inv.role] ?? inv.role}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-600">
                        {formatDateTime(inv.expiresAt)}
                      </td>
                      <td className="px-4 py-3 text-xs">
                        {inv.acceptedAt ? (
                          <span className="inline-flex rounded-full bg-emerald-50 px-2 py-0.5 font-medium text-emerald-text">
                            Accepted
                          </span>
                        ) : expired ? (
                          <span className="inline-flex rounded-full bg-red-50 px-2 py-0.5 font-medium text-status-danger">
                            Expired
                          </span>
                        ) : (
                          <span className="inline-flex rounded-full bg-amber-50 px-2 py-0.5 font-medium text-status-warning">
                            Pending
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {!inv.acceptedAt && (
                          <div className="flex items-center justify-end gap-2">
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
                  );
                })
              )}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
