'use client';

import { useQuery } from '@tanstack/react-query';
import { Card } from '@/components/ui/primitives';
import { EmptyState, ErrorState, PageSkeleton } from '@/components/ui/states';
import { StatusBadge } from '@/components/ui/status-badge';
import { PageHeader } from '@/components/ui/telemetry';
import { apiRequest } from '@/lib/api-client';
import { formatBdtFromPaisa } from '@/lib/format';
import { formatDateTime } from '@/lib/utils';

interface CustomerPaymentRow {
  id: string;
  merchantTranId: string;
  amountPaisa: string;
  status: string;
  createdAt: string;
  shipment: { trackingCode: string };
}

export default function CustomerPaymentsPage() {
  const query = useQuery({
    queryKey: ['customer-payments'],
    queryFn: () => apiRequest<CustomerPaymentRow[]>('/payments'),
  });
  return (
    <div className="space-y-5">
      <PageHeader title="Payment History" description="All online payments (BDT) linked to your shipments." />
      {query.isLoading && <PageSkeleton />}
      {query.isError && <ErrorState message={query.error.message} />}
      {query.data && query.data.data.length === 0 && <EmptyState title="No payments yet" description="Initiated online transactions appear here." />}
      {query.data && query.data.data.length > 0 && (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border-subtle bg-canvas text-xs uppercase text-muted">
              <tr><th className="px-4 py-3">Transaction</th><th className="px-4 py-3">Shipment</th><th className="px-4 py-3">Amount</th><th className="px-4 py-3">Status</th></tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {query.data.data.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-3 font-mono text-xs">{p.merchantTranId}<div className="font-sans text-[11px] text-muted">{formatDateTime(p.createdAt)}</div></td>
                  <td className="px-4 py-3 font-mono text-xs">{p.shipment.trackingCode}</td>
                  <td className="px-4 py-3 font-mono text-xs">{formatBdtFromPaisa(p.amountPaisa)}</td>
                  <td className="px-4 py-3"><StatusBadge status={p.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
