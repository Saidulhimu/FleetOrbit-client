'use client';

import { useQuery } from '@tanstack/react-query';
import { Button, Card } from '@/components/ui/primitives';
import { EmptyState, ErrorState, PageSkeleton } from '@/components/ui/states';
import { StatusBadge } from '@/components/ui/status-badge';
import { PageHeader } from '@/components/ui/telemetry';
import { apiRequest } from '@/lib/api-client';
import { formatBdtFromPaisa } from '@/lib/format';
import type { ShipmentRecord } from '@/types/domain';

export default function CustomerInvoicesPage() {
  const query = useQuery({
    queryKey: ['customer-shipments'],
    queryFn: () => apiRequest<ShipmentRecord[]>('/shipments'),
  });
  return (
    <div className="space-y-5">
      <PageHeader
        title="Invoices & e-POD Receipts"
        description="Immutable booking price snapshots and verified delivery confirmations."
        actions={<Button variant="outline" onClick={() => window.print()}>Print Page</Button>}
      />
      {query.isLoading && <PageSkeleton />}
      {query.isError && <ErrorState message={query.error.message} />}
      {query.data && query.data.data.length === 0 && <EmptyState title="No invoices yet" description="Booked shipments generate invoices automatically." />}
      <div className="space-y-3">
        {(query.data?.data ?? []).map((s) => (
          <Card key={s.id} className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="font-mono text-sm font-bold text-orbit-navy">INV-{s.trackingCode}</p>
              <p className="text-xs text-muted">{s.pickupCity} → {s.dropoffCity} · {s.receiverName}</p>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-mono text-sm font-semibold">{formatBdtFromPaisa(s.pricePaisa)}</span>
              <StatusBadge status={s.paymentStatus} />
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
