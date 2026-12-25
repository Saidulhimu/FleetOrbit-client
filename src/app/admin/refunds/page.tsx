'use client';

import { useQuery } from '@tanstack/react-query';
import { Card } from '@/components/ui/primitives';
import { EmptyState, ErrorState, PageSkeleton } from '@/components/ui/states';
import { PageHeader } from '@/components/ui/telemetry';
import { apiRequest } from '@/lib/api-client';
import { formatBdtFromPaisa } from '@/lib/format';

interface PaymentWithRefunds {
  id: string;
  merchantTranId: string;
  refunds: Array<{ id: string; amountPaisa: string; reason: string; createdAt: string }>;
}

export default function AdminRefundsPage() {
  const query = useQuery({
    queryKey: ['admin-payments'],
    queryFn: () => apiRequest<PaymentWithRefunds[]>('/payments'),
  });
  const refunds = (query.data?.data ?? []).flatMap((p) =>
    p.refunds.map((r) => ({ ...r, merchantTranId: p.merchantTranId })),
  );
  return (
    <div className="space-y-5">
      <PageHeader title="Refund History" description="Immutable refund records linked to original payments." />
      {query.isLoading && <PageSkeleton />}
      {query.isError && <ErrorState message={query.error.message} />}
      {query.data && refunds.length === 0 && <EmptyState title="No refunds recorded" description="Refunds executed from Payments Ledger appear here." />}
      {refunds.length > 0 && (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border-subtle bg-canvas text-xs uppercase text-muted">
              <tr><th className="px-4 py-3">Original Txn</th><th className="px-4 py-3">Amount</th><th className="px-4 py-3">Reason</th></tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {refunds.map((r) => (
                <tr key={r.id}>
                  <td className="px-4 py-3 font-mono text-xs">{r.merchantTranId}</td>
                  <td className="px-4 py-3 font-mono text-xs">{formatBdtFromPaisa(r.amountPaisa)}</td>
                  <td className="px-4 py-3 text-xs text-muted">{r.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
