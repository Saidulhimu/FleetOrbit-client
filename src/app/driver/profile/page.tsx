'use client';

import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, Clock, FileUp, ShieldAlert } from 'lucide-react';
import { ProfileView } from '@/components/features/profile-view';
import { Button, Card, Field, Input, Select } from '@/components/ui/primitives';
import { useToast } from '@/components/ui/toast';
import { apiRequest } from '@/lib/api-client';
import { formatDate, formatDateTime } from '@/lib/utils';
import type { LicenceClass } from '@/types/domain';

interface MyDriverProfile {
  id: string;
  licenceNo: string;
  licenceClass: LicenceClass;
  licenceExpiry: string;
  licenceExpired: boolean;
  dutyState: string;
  pendingRenewal: {
    id: string;
    submittedAt: string;
    metadata?: {
      licenceNo?: string;
      licenceClass?: string;
      licenceExpiry?: string;
      proofReference?: string;
    } | null;
  } | null;
  lastLicenceReview: {
    action: string;
    reason: string | null;
    at: string;
  } | null;
}

export default function DriverProfilePage() {
  const queryClient = useQueryClient();
  const { pushToast } = useToast();
  const [licenceNo, setLicenceNo] = useState('');
  const [licenceClass, setLicenceClass] = useState<LicenceClass>('MEDIUM');
  const [licenceExpiry, setLicenceExpiry] = useState('');
  const [proofReference, setProofReference] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const driverQuery = useQuery({
    queryKey: ['driver-me'],
    queryFn: () => apiRequest<MyDriverProfile>('/drivers/me'),
  });

  const driver = driverQuery.data?.data;

  async function submitRenewal(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiRequest('/drivers/me/licence-renewal', {
        method: 'POST',
        body: {
          licenceNo: licenceNo || driver?.licenceNo || '',
          licenceClass,
          licenceExpiry,
          proofReference,
          notes: notes.trim() || undefined,
        },
      });
      await queryClient.invalidateQueries({ queryKey: ['driver-me'] });
      setProofReference('');
      setNotes('');
      pushToast({
        variant: 'success',
        title: 'Renewal proof submitted!',
        description: 'Fleet Manager / Admin has been notified to review and approve your licence.',
      });
    } catch (error) {
      pushToast({
        variant: 'error',
        title: 'Submission failed',
        description: error instanceof Error ? error.message : 'Please check your details.',
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <ProfileView />

      {driver && (
        <Card className="space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border-subtle pb-4">
            <div>
              <h2 className="font-display text-lg font-bold text-orbit-navy">
                Driving Licence Compliance &amp; Renewal Proof
              </h2>
              <p className="mt-0.5 text-xs text-muted">
                Current Licence: <span className="font-mono font-semibold">{driver.licenceNo}</span>{' '}
                ({driver.licenceClass}) · Expires {formatDate(driver.licenceExpiry)}
              </p>
            </div>
            {driver.pendingRenewal ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-status-warning border border-amber-200">
                <Clock className="h-3.5 w-3.5" />
                Pending Approval
              </span>
            ) : driver.licenceExpired ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-status-danger border border-red-200">
                <ShieldAlert className="h-3.5 w-3.5" />
                Expired — Renewal Required
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-text border border-emerald-200">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Verified &amp; Active
              </span>
            )}
          </div>

          {driver.pendingRenewal && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
              Your renewal request for{' '}
              <strong className="font-mono">{driver.pendingRenewal.metadata?.licenceNo}</strong> (ref:{' '}
              <span className="font-mono">{driver.pendingRenewal.metadata?.proofReference}</span>) was
              submitted on {formatDateTime(driver.pendingRenewal.submittedAt)} and is awaiting Fleet
              Manager / Admin verification.
            </div>
          )}

          {driver.lastLicenceReview?.action === 'DRIVER_LICENCE_RENEWAL_REJECTED' && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3.5 text-xs text-status-danger">
              Last submission was declined: {driver.lastLicenceReview.reason}
            </div>
          )}

          <form onSubmit={(e) => void submitRenewal(e)} className="grid gap-4 sm:grid-cols-2">
            <Field label="Renewed / Upgraded Licence Number">
              <Input
                required
                value={licenceNo || driver.licenceNo}
                onChange={(e) => setLicenceNo(e.target.value)}
                className="font-mono"
                placeholder="DH-DRV-2026-XXX"
              />
            </Field>
            <Field label="Licence Class">
              <Select
                value={licenceClass}
                onChange={(e) => setLicenceClass(e.target.value as LicenceClass)}
              >
                <option value="LIGHT">LIGHT (Van / Pickup)</option>
                <option value="MEDIUM">MEDIUM (Small Truck)</option>
                <option value="HEAVY">HEAVY (Medium / Heavy Truck)</option>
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
            <Field label="BRTA Renewal Slip / Proof Reference" hint="Slip ID, e-licence code, or document URL">
              <Input
                required
                value={proofReference}
                onChange={(e) => setProofReference(e.target.value)}
                placeholder="BRTA-RNW-2026-88412"
              />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Additional Note (optional)">
                <Input
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Any context for the Fleet Manager..."
                />
              </Field>
            </div>
            <div className="sm:col-span-2">
              <Button type="submit" disabled={submitting}>
                <FileUp className="h-4 w-4" />
                {submitting ? 'Submitting Proof...' : 'Submit Licence Renewal Proof'}
              </Button>
            </div>
          </form>
        </Card>
      )}
    </div>
  );
}
