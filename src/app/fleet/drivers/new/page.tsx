'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Info, RefreshCw } from 'lucide-react';
import { Button, Card, Field, Input, Select } from '@/components/ui/primitives';
import { PageHeader } from '@/components/ui/telemetry';
import { useToast } from '@/components/ui/toast';
import { apiRequest } from '@/lib/api-client';
import { getErrorMessage } from '@/lib/errors';

interface UnlinkedDriverResponse {
  users: Array<{ id: string; name: string; email: string; phone: string | null; isActive: boolean }>;
  suggestedLicenceNo: string;
}

function addYearsDateInput(years: number): string {
  const d = new Date();
  d.setFullYear(d.getFullYear() + years);
  return d.toISOString().slice(0, 10);
}

export default function NewDriverPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { pushToast } = useToast();
  const [userId, setUserId] = useState('');
  const [licenceNo, setLicenceNo] = useState('');
  const [licenceClass, setLicenceClass] = useState('MEDIUM');
  const [licenceExpiry, setLicenceExpiry] = useState(() => addYearsDateInput(2));
  const [submitting, setSubmitting] = useState(false);

  const unlinkedQuery = useQuery({
    queryKey: ['unlinked-driver-users'],
    queryFn: () => apiRequest<UnlinkedDriverResponse>('/drivers/unlinked-users'),
  });

  useEffect(() => {
    const suggested = unlinkedQuery.data?.data.suggestedLicenceNo;
    if (suggested && !licenceNo) {
      setLicenceNo(suggested);
    }
  }, [unlinkedQuery.data, licenceNo]);

  useEffect(() => {
    const users = unlinkedQuery.data?.data.users ?? [];
    if (!userId && users.length === 1 && users[0]) {
      setUserId(users[0].id);
    }
  }, [unlinkedQuery.data, userId]);

  const unlinkedUsers = unlinkedQuery.data?.data.users ?? [];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiRequest('/drivers', {
        method: 'POST',
        body: {
          userId: userId.trim(),
          licenceNo: licenceNo.trim().toUpperCase(),
          licenceClass,
          licenceExpiry: new Date(`${licenceExpiry}T00:00:00.000Z`).toISOString(),
        },
      });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['drivers'] }),
        queryClient.invalidateQueries({ queryKey: ['unlinked-driver-users'] }),
      ]);
      pushToast({ variant: 'success', title: 'Driver licence profile created' });
      router.push('/fleet/drivers');
    } catch (error) {
      pushToast({
        variant: 'error',
        title: 'Could not save licence profile',
        description: getErrorMessage(error),
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <PageHeader
        title="Register Driver Licence"
        description="Assign licence credentials and expiry date to an activated Driver account."
        actions={
          <Link
            href="/fleet/drivers"
            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border-subtle bg-surface px-3 text-xs font-medium text-orbit-navy hover:bg-slate-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back
          </Link>
        }
      />

      <div className="flex items-start gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
        <p>
          Driver login accounts are created by <strong>Admin</strong> via Staff Invitations. Once a
          driver activates their account, select them below and record their licence details here.
        </p>
      </div>

      <Card>
        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          {unlinkedUsers.length > 0 ? (
            <Field label="Select Invited Driver Account">
              <Select required value={userId} onChange={(e) => setUserId(e.target.value)}>
                <option value="">Choose a driver awaiting licence setup...</option>
                {unlinkedUsers.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} — {u.email}
                  </option>
                ))}
              </Select>
            </Field>
          ) : (
            <div className="space-y-2">
              <div className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-950">
                {unlinkedQuery.isLoading
                  ? 'Checking for newly invited driver accounts...'
                  : 'All current Driver accounts already have licence profiles. Invite a new Driver from Admin → Invitations first.'}
              </div>
              <Field label="Driver User ID (manual fallback)" hint="Only needed if linking by exact ID">
                <Input
                  required
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                  className="font-mono text-xs"
                  placeholder="Paste driver user ID"
                />
              </Field>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <div className="mb-1 flex items-center justify-between">
                <label htmlFor="lic-no" className="text-xs font-medium text-ink">
                  Licence No
                </label>
                {unlinkedQuery.data?.data.suggestedLicenceNo && (
                  <button
                    type="button"
                    onClick={() => setLicenceNo(unlinkedQuery.data!.data.suggestedLicenceNo)}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-electric-blue hover:underline"
                  >
                    <RefreshCw className="h-3 w-3" />
                    Use serial
                  </button>
                )}
              </div>
              <Input
                id="lic-no"
                required
                value={licenceNo}
                onChange={(e) => setLicenceNo(e.target.value)}
                className="font-mono uppercase"
                placeholder="BD-DL-2026-0001"
              />
              <p className="mt-1 text-[11px] text-muted">
                Auto-generated serial — replace with official BRTA number if available.
              </p>
            </div>

            <Field label="Licence Class">
              <Select value={licenceClass} onChange={(e) => setLicenceClass(e.target.value)}>
                <option value="LIGHT">LIGHT — Vans &amp; Pickups</option>
                <option value="MEDIUM">MEDIUM — Small Box Trucks</option>
                <option value="HEAVY">HEAVY — Medium &amp; Linehaul Trucks</option>
              </Select>
            </Field>
          </div>

          <div className="space-y-2">
            <Field label="Licence Expiry Date">
              <Input
                type="date"
                required
                value={licenceExpiry}
                onChange={(e) => setLicenceExpiry(e.target.value)}
              />
            </Field>
            <div className="flex flex-wrap items-center gap-2 text-[11px]">
              <span className="text-muted">Quick set:</span>
              {[1, 2, 3].map((yrs) => (
                <button
                  key={yrs}
                  type="button"
                  onClick={() => setLicenceExpiry(addYearsDateInput(yrs))}
                  className="rounded border border-border-subtle bg-canvas px-2 py-0.5 font-medium text-orbit-navy hover:bg-slate-200/70"
                >
                  +{yrs} {yrs === 1 ? 'Year' : 'Years'}
                </button>
              ))}
            </div>
          </div>

          <Button
            type="submit"
            variant="secondary"
            size="lg"
            className="w-full"
            disabled={submitting || !userId.trim()}
          >
            {submitting ? 'Saving...' : 'Save Driver Licence Profile'}
          </Button>
        </form>
      </Card>
    </div>
  );
}
