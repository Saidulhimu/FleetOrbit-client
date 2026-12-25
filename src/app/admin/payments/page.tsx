'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Button, Card } from '@/components/ui/primitives';
import { EmptyState, ErrorState, PageSkeleton } from '@/components/ui/states';
import { StatusBadge } from '@/components/ui/status-badge';
import { PageHeader } from '@/components/ui/telemetry';
import { useToast } from '@/components/ui/toast';
import { apiRequest } from '@/lib/api-client';
import { formatBdtFromPaisa } from '@/lib/format';
import { formatDateTime } from '@/lib/utils';

interface PaymentRow {
  id: string;
  merchantTranId: string;
  amountPaisa: string;
  refundedAmountPaisa: string;
  method: string;
  status: string;
  createdAt: string;
  shipment: { trackingCode: string; customer: { name: string; email: string } };
}

export default function AdminPaymentsPage() {
  const queryClient = useQueryClient();
  const { pushToast } = useToast();
  const query = useQuery({
    queryKey: ['admin-payments'],
    queryFn: () => apiRequest<PaymentRow[]>('/payments'),
  });

  async function issueRefund(payment: PaymentRow) {
    const remaining = BigInt(payment.amountPaisa) - BigInt(payment.refundedAmountPaisa);
    try {
      await apiRequest(`/payments/${payment.id}/refund`, {
        method: 'POST',
        body: { amountPaisa: remaining.toString(), reason: 'Admin authorized full refund' },
      });
      await queryClient.invalidateQueries({ queryKey: ['admin-payments'] });
      pushToast({ variant: 'success', title: 'Refund recorded' });
    } catch (error) {
      pushToast({ variant: 'error', title: 'Refund failed', description: error instanceof Error ? error.message : 'Error' });
    }
  }

  return (
    <div className="space-y-5">
      <PageHeader title="Payments Ledger (BDT)" description="Verified online transactions and separate refund records." />
      {query.isLoading && <PageSkeleton />}
      {query.isError && <ErrorState message={query.error.message} onRetry={() => void query.refetch()} />}
      {query.data && query.data.data.length === 0 && (
        <EmptyState title="No payments yet" description="Initiated and verified SSLCommerz transactions appear here." />
      )}
      {query.data && query.data.data.length > 0 && (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border-subtle bg-canvas text-xs uppercase text-muted">
              <tr><th className="px-4 py-3">Merchant Txn</th><th className="px-4 py-3">Shipment</th><th className="px-4 py-3">Amount</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Action</th></tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {query.data.data.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-3 font-mono text-xs">{p.merchantTranId}<div className="font-sans text-[11px] text-muted">{formatDateTime(p.createdAt)}</div></td>
                  <td className="px-4 py-3 font-mono text-xs">{p.shipment.trackingCode}<div className="font-sans text-[11px] text-muted">{p.shipment.customer.name}</div></td>
                  <td className="px-4 py-3 font-mono text-xs">{formatBdtFromPaisa(p.amountPaisa)}</td>
                  <td className="px-4 py-3"><StatusBadge status={p.status} /></td>
                  <td className="px-4 py-3">
                    {p.status === 'PAID' && (
                      <Button size="sm" variant="outline" onClick={() => void issueRefund(p)}>Refund</Button>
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
