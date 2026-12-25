'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { CheckCircle2, Clock, Package, Truck } from 'lucide-react';
import { ErrorState, PageSkeleton } from '@/components/ui/states';
import { MetricCard, PageHeader } from '@/components/ui/telemetry';
import { apiRequest } from '@/lib/api-client';
import type { ShipmentRecord } from '@/types/domain';

export default function CustomerDashboardPage() {
  const query = useQuery({
    queryKey: ['customer-shipments'],
    queryFn: () => apiRequest<ShipmentRecord[]>('/shipments'),
  });

  if (query.isLoading) return <PageSkeleton />;
  if (query.isError) return <ErrorState message={query.error.message} onRetry={() => void query.refetch()} />;

  const items = query.data?.data ?? [];
  const active = items.filter((s) => ['CONFIRMED', 'ASSIGNED', 'PICKED_UP', 'IN_TRANSIT', 'OUT_FOR_DELIVERY'].includes(s.status)).length;
  const delivered = items.filter((s) => s.status === 'DELIVERED').length;
  const unpaid = items.filter((s) => ['UNPAID', 'INITIATED', 'COD_DUE'].includes(s.paymentStatus)).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customer Dashboard"
        description="Track your consignments, manage bookings, and view verified e-POD receipts."
        actions={
          <Link href="/customer/book-shipment" className="rounded-md bg-signal-orange px-4 py-2 text-sm font-medium text-white hover:bg-signal-orange-hover">
            Book Shipment
          </Link>
        }
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard label="Total Bookings" value={items.length} icon={Package} />
        <MetricCard label="Active Shipments" value={active} icon={Truck} />
        <MetricCard label="Delivered" value={delivered} icon={CheckCircle2} />
        <MetricCard label="Payment Pending / COD" value={unpaid} icon={Clock} />
      </div>
    </div>
  );
}
