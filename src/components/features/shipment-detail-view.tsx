'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Button, Card, Input } from '@/components/ui/primitives';
import { ErrorState, PageSkeleton } from '@/components/ui/states';
import { StatusBadge } from '@/components/ui/status-badge';
import { PageHeader, Timeline } from '@/components/ui/telemetry';
import { useToast } from '@/components/ui/toast';
import { apiRequest } from '@/lib/api-client';
import { getErrorMessage } from '@/lib/errors';
import { formatBdtFromPaisa, formatVolumeFromMl, formatWeightFromGrams } from '@/lib/format';
import { queryKeys } from '@/lib/query-keys';
import { formatDateTime } from '@/lib/utils';
import type { ShipmentRecord } from '@/types/domain';

export function ShipmentDetailView({
  shipmentId,
  backHref,
  showTrackingLink = false,
  allowCancel = false,
}: {
  shipmentId: string;
  backHref: string;
  showTrackingLink?: boolean;
  allowCancel?: boolean;
}) {
  const queryClient = useQueryClient();
  const { pushToast } = useToast();
  const [cancelReason, setCancelReason] = useState('');
  const [cancelling, setCancelling] = useState(false);

  const query = useQuery({
    queryKey: ['shipment', shipmentId],
    queryFn: () => apiRequest<ShipmentRecord>(`/shipments/${shipmentId}`),
  });

  if (query.isLoading) return <PageSkeleton />;
  if (query.isError) return <ErrorState message={query.error.message} onRetry={() => void query.refetch()} />;

  const s = query.data?.data;
  if (!s) return null;

  const canCancel = allowCancel && (s.status === 'PENDING_PAYMENT' || s.status === 'CONFIRMED');

  async function handleCancel() {
    if (!cancelReason.trim()) return;
    setCancelling(true);
    try {
      await apiRequest(`/shipments/${shipmentId}/cancel`, {
        method: 'POST',
        body: { reason: cancelReason.trim() },
      });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.shipments.detail(shipmentId) }),
        queryClient.invalidateQueries({ queryKey: queryKeys.shipments.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.shipments.unassigned }),
        queryClient.invalidateQueries({ queryKey: ['reports-overview'] }),
        queryClient.invalidateQueries({ queryKey: ['reports-operations'] }),
      ]);
      pushToast({ variant: 'success', title: 'Shipment cancelled' });
      setCancelReason('');
    } catch (error) {
      pushToast({
        variant: 'error',
        title: 'Cancellation failed',
        description: getErrorMessage(error, 'Unable to cancel.'),
      });
    } finally {
      setCancelling(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={s.trackingCode}
        description={`${s.pickupCity} → ${s.dropoffCity} · ${s.description}`}
        actions={
          <div className="flex items-center gap-2">
            <StatusBadge status={s.status} />
            <StatusBadge status={s.paymentStatus} />
            {showTrackingLink && (
              <Link
                href={`/customer/tracking/${s.id}`}
                className="rounded-md bg-orbit-navy px-3 py-2 text-xs font-medium text-white hover:bg-slate-800"
              >
                Track Map
              </Link>
            )}
            <Link href={backHref} className="rounded-md border border-border-subtle bg-surface px-3 py-2 text-xs font-medium hover:bg-slate-50">
              Back
            </Link>
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="space-y-3 lg:col-span-2">
          <h2 className="font-display text-base font-semibold text-orbit-navy">Shipment Snapshot</h2>
          <div className="grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <p className="text-xs text-muted">Pickup</p>
              <p className="font-medium">{s.pickupAddress}</p>
              <p className="text-xs text-muted">{s.pickupCity}</p>
            </div>
            <div>
              <p className="text-xs text-muted">Drop-off</p>
              <p className="font-medium">{s.dropoffAddress}</p>
              <p className="text-xs text-muted">{s.dropoffCity}</p>
            </div>
            <div>
              <p className="text-xs text-muted">Receiver</p>
              <p className="font-medium">{s.receiverName}</p>
              <p className="font-mono text-xs text-muted">{s.receiverPhone}</p>
            </div>
            <div>
              <p className="text-xs text-muted">Load &amp; Quote</p>
              <p className="font-mono text-xs">
                {formatWeightFromGrams(s.weightG)} · {formatVolumeFromMl(s.volumeMl)} ({s.packageCount} pkg)
              </p>
              <p className="font-mono text-base font-bold text-orbit-navy">
                {formatBdtFromPaisa(s.pricePaisa)}
              </p>
            </div>
          </div>

          {canCancel && (
            <div className="border-t border-border-subtle pt-4">
              <p className="mb-2 text-xs font-semibold text-status-danger">Cancel before dispatch</p>
              <div className="flex gap-2">
                <Input
                  placeholder="Cancellation reason..."
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                />
                <Button variant="danger" onClick={() => void handleCancel()} disabled={cancelling || cancelReason.trim().length < 3}>
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </Card>

        <Card>
          <h2 className="mb-4 font-display text-base font-semibold text-orbit-navy">Status Timeline</h2>
          <Timeline
            items={(s.statusEvents ?? []).map((evt) => ({
              id: evt.id,
              title: evt.toStatus.replaceAll('_', ' '),
              subtitle: evt.reason ?? undefined,
              timestamp: formatDateTime(evt.createdAt),
              tone: evt.toStatus === 'DELIVERED' ? 'success' : evt.toStatus === 'FAILED_ATTEMPT' ? 'danger' : 'default',
            }))}
          />
        </Card>
      </div>
    </div>
  );
}
