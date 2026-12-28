'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, FileCheck2, ShieldAlert, XCircle } from 'lucide-react';
import { Button, Card, Field, Input, Select } from '@/components/ui/primitives';
import { EmptyState, ErrorState, PageSkeleton } from '@/components/ui/states';
import { StatusBadge } from '@/components/ui/status-badge';
import { PageHeader } from '@/components/ui/telemetry';
import { useToast } from '@/components/ui/toast';
import { apiRequest } from '@/lib/api-client';
import { formatDate, formatDateTime } from '@/lib/utils';
import type { DriverRecord, LicenceClass } from '@/types/domain';

interface PendingRenewal {
  id: string;
  driverId: string;
  submittedAt: string;
  notes: string | null;
  metadata: {
    driverName?: string;
    previousLicenceNo?: string;
    previousLicenceExpiry?: string;
    licenceNo?: string;
    licenceClass?: LicenceClass;
    licenceExpiry?: string;
    proofReference?: string;
  } | null;
}

export function DriversListView({
  canManage = false,
  newHref,
  detailBasePath,
}: {
  canManage?: boolean;
  newHref?: string;
  detailBasePath?: string;
}) {
  const queryClient = useQueryClient();
  const { pushToast } = useToast();
  const [renewTarget, setRenewTarget] = useState<DriverRecord | null>(null);
  const [licenceNo, setLicenceNo] = useState('');
  const [licenceClass, setLicenceClass] = useState<LicenceClass>('MEDIUM');
  const [licenceExpiry, setLicenceExpiry] = useState('');
  const [reason, setReason] = useState('Verified renewed BRTA licence document');
  const [busyId, setBusyId] = useState<string | null>(null);

  const query = useQuery({
    queryKey: ['drivers'],
    queryFn: () => apiRequest<DriverRecord[]>('/drivers'),
  });

  const pendingQuery = useQuery({
    queryKey: ['drivers-pending-renewals'],
    queryFn: () => apiRequest<PendingRenewal[]>('/drivers/licence-renewals/pending'),
    enabled: canManage,
  });

  function openRenewModal(driver: DriverRecord) {
    setRenewTarget(driver);
    setLicenceNo(driver.licenceNo);
    setLicenceClass(driver.licenceClass);
    const defaultNextYear = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);
    setLicenceExpiry(defaultNextYear);
    setReason('Verified renewed BRTA licence document');
  }

  async function invalidateDriverQueries() {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['drivers'] }),
      queryClient.invalidateQueries({ queryKey: ['drivers-pending-renewals'] }),
      queryClient.invalidateQueries({ queryKey: ['eligible-drivers'] }),
      queryClient.invalidateQueries({ queryKey: ['notifications'] }),
    ]);
  }

  async function handleReview(driverId: string, decision: 'APPROVE' | 'REJECT') {
    setBusyId(driverId);
    try {
      await apiRequest(`/drivers/${driverId}/licence-review`, {
        method: 'POST',
        body: {
          decision,
          reason:
            decision === 'APPROVE'
              ? 'Renewed licence proof verified and approved'
              : 'Submitted proof could not be verified — please re-submit clear BRTA reference.',
        },
      });
      await invalidateDriverQueries();
      pushToast({
        variant: decision === 'APPROVE' ? 'success' : 'info',
        title:
          decision === 'APPROVE'
            ? 'Licence approved — driver cleared for trips!'
            : 'Renewal request rejected',
      });
    } catch (error) {
      pushToast({
        variant: 'error',
        title: 'Review failed',
        description: error instanceof Error ? error.message : 'Unable to review licence.',
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleDirectRenew(e: React.FormEvent) {
    e.preventDefault();
    if (!renewTarget) return;
    setBusyId(renewTarget.id);
    try {
      await apiRequest(`/drivers/${renewTarget.id}/renew-licence`, {
        method: 'POST',
        body: { licenceNo, licenceClass, licenceExpiry, reason },
      });
      await invalidateDriverQueries();
      pushToast({
        variant: 'success',
        title: `${renewTarget.user.name} licence renewed`,
        description: 'Driver is now eligible for dispatch assignments.',
      });
      setRenewTarget(null);
    } catch (error) {
      pushToast({
        variant: 'error',
        title: 'Renewal failed',
        description: error instanceof Error ? error.message : 'Unable to renew licence.',
      });
    } finally {
      setBusyId(null);
    }
  }

  const pendingRenewals = pendingQuery.data?.data ?? [];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Driver Registry"
        description="Licence validity, renewal approvals, class compatibility, duty state, and active trip status."
        actions={
          canManage && newHref ? (
            <Link
              href={newHref}
              className="rounded-md bg-signal-orange px-4 py-2 text-sm font-medium text-white hover:bg-signal-orange-hover"
            >
              Add Driver Profile
            </Link>
          ) : undefined
        }
      />

      {/* Pending Licence Renewal Approval Queue */}
      {canManage && pendingRenewals.length > 0 && (
        <Card className="border-amber-300 bg-amber-50/60 space-y-3">
          <div className="flex items-center gap-2 text-amber-900">
            <FileCheck2 className="h-5 w-5 text-signal-orange" />
            <h2 className="font-display text-base font-bold">
              Pending Licence Renewal Proofs ({pendingRenewals.length})
            </h2>
          </div>
          <div className="space-y-2.5">
            {pendingRenewals.map((req) => (
              <div
                key={req.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-amber-200 bg-surface p-4"
              >
                <div className="space-y-1 text-xs">
                  <p className="text-sm font-bold text-orbit-navy">
                    {req.metadata?.driverName ?? 'Driver'}
                  </p>
                  <p className="font-mono text-ink">
                    New Licence: <strong>{req.metadata?.licenceNo}</strong> ({req.metadata?.licenceClass}) ·
                    Valid Until: <strong>{formatDate(req.metadata?.licenceExpiry)}</strong>
                  </p>
                  <p className="text-muted">
                    Proof / Ref:{' '}
                    <span className="font-mono text-electric-blue">
                      {req.metadata?.proofReference ?? '—'}
                    </span>{' '}
                    · Submitted {formatDateTime(req.submittedAt)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    disabled={busyId === req.driverId}
                    onClick={() => void handleReview(req.driverId, 'APPROVE')}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Approve &amp; Clear
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={busyId === req.driverId}
                    onClick={() => void handleReview(req.driverId, 'REJECT')}
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    Reject
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {query.isLoading && <PageSkeleton />}
      {query.isError && <ErrorState message={query.error.message} onRetry={() => void query.refetch()} />}
      {query.data && query.data.data.length === 0 && (
        <EmptyState
          title="No driver profiles yet"
          description="Create driver profiles linked to invited DRIVER accounts."
        />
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
                {canManage && <th className="px-4 py-3">Compliance Action</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {query.data.data.map((driver) => (
                <tr key={driver.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    {detailBasePath ? (
                      <Link
                        href={`${detailBasePath}/${driver.id}`}
                        className="font-semibold text-orbit-navy hover:underline"
                      >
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
                      <div className="mt-0.5 inline-flex items-center gap-1 rounded bg-red-50 px-1.5 py-0.5 font-sans text-[11px] font-semibold text-status-danger">
                        <ShieldAlert className="h-3 w-3" />
                        EXPIRED
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={driver.dutyState} />
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-muted">
                    {driver.activeTrip ? driver.activeTrip.code : 'Available'}
                  </td>
                  {canManage && (
                    <td className="px-4 py-3">
                      <Button
                        size="sm"
                        variant={driver.licenceExpired ? 'primary' : 'outline'}
                        onClick={() => openRenewModal(driver)}
                      >
                        {driver.licenceExpired ? 'Approve Renewal' : 'Update Licence'}
                      </Button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {/* Direct Licence Renewal & Verification Modal */}
      {renewTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="w-full max-w-md rounded-2xl border border-border-subtle bg-surface p-6 shadow-2xl">
            <h2 className="font-display text-lg font-bold text-orbit-navy">
              Verify &amp; Renew Driving Licence
            </h2>
            <p className="mt-1 text-xs text-muted">
              Driver: <strong>{renewTarget.user.name}</strong> · Approving clears them for dispatch
              and logs an audit trail.
            </p>
            <form onSubmit={(e) => void handleDirectRenew(e)} className="mt-5 space-y-4">
              <Field label="Licence Number">
                <Input
                  required
                  value={licenceNo}
                  onChange={(e) => setLicenceNo(e.target.value)}
                  className="font-mono"
                />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Licence Class">
                  <Select
                    value={licenceClass}
                    onChange={(e) => setLicenceClass(e.target.value as LicenceClass)}
                  >
                    <option value="LIGHT">LIGHT</option>
                    <option value="MEDIUM">MEDIUM</option>
                    <option value="HEAVY">HEAVY</option>
                  </Select>
                </Field>
                <Field label="New Expiry Date">
                  <Input
                    type="date"
                    required
                    value={licenceExpiry}
                    onChange={(e) => setLicenceExpiry(e.target.value)}
                    className="font-mono"
                  />
                </Field>
              </div>
              <Field label="Verification Note / BRTA Proof Ref">
                <Input
                  required
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="BRTA slip / renewal receipt verified"
                />
              </Field>
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setRenewTarget(null)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={busyId === renewTarget.id}>
                  {busyId === renewTarget.id ? 'Approving...' : 'Approve & Clear Driver'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
