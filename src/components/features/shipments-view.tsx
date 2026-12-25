'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, Input, Select } from '@/components/ui/primitives';
import { EmptyState, ErrorState, PageSkeleton } from '@/components/ui/states';
import { StatusBadge } from '@/components/ui/status-badge';
import { PageHeader } from '@/components/ui/telemetry';
import { apiRequest } from '@/lib/api-client';
import { formatBdtFromPaisa, formatVolumeFromMl, formatWeightFromGrams } from '@/lib/format';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import type { ShipmentRecord } from '@/types/domain';

export function ShipmentsTableView({
  title,
  description,
  detailBasePath,
  action,
}: {
  title: string;
  description: string;
  detailBasePath: string;
  action?: React.ReactNode;
}) {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const debouncedSearch = useDebouncedValue(search, 250);

  const query = useQuery({
    queryKey: ['shipments', debouncedSearch, status],
    queryFn: () => {
      const qs = new URLSearchParams();
      if (debouncedSearch.trim()) qs.set('search', debouncedSearch.trim());
      if (status) qs.set('status', status);
      return apiRequest<ShipmentRecord[]>(`/shipments?${qs.toString()}`);
    },
  });

  return (
    <div className="space-y-5">
      <PageHeader title={title} description={description} actions={action} />

      <div className="flex flex-wrap gap-3">
        <Input
          placeholder="Search tracking code, receiver, or city..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-xs"
        />
        <Select value={status} onChange={(e) => setStatus(e.target.value)} className="w-48">
          <option value="">All statuses</option>
          <option value="PENDING_PAYMENT">Pending Payment</option>
          <option value="CONFIRMED">Confirmed</option>
          <option value="ASSIGNED">Assigned</option>
          <option value="PICKED_UP">Picked Up</option>
          <option value="IN_TRANSIT">In Transit</option>
          <option value="OUT_FOR_DELIVERY">Out for Delivery</option>
          <option value="DELIVERED">Delivered</option>
          <option value="FAILED_ATTEMPT">Failed Attempt</option>
          <option value="CANCELLED">Cancelled</option>
        </Select>
      </div>

      {query.isLoading && <PageSkeleton />}
      {query.isError && (
        <ErrorState message={query.error.message} onRetry={() => void query.refetch()} />
      )}
      {query.data && query.data.data.length === 0 && (
        <EmptyState
          title="No shipments found"
          description="Shipments matching your current filters will appear here."
        />
      )}

      {query.data && query.data.data.length > 0 && (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border-subtle bg-canvas text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-3">Tracking</th>
                <th className="px-4 py-3">Route</th>
                <th className="px-4 py-3">Load</th>
                <th className="px-4 py-3">Quote (BDT)</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Payment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {query.data.data.map((shipment) => (
                <tr key={shipment.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-orbit-navy">
                    <Link href={`${detailBasePath}/${shipment.id}`} className="hover:underline">
                      {shipment.trackingCode}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted">
                    {shipment.pickupCity} → {shipment.dropoffCity}
                    <div className="text-[11px] text-slate-500">{shipment.receiverName}</div>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs">
                    {formatWeightFromGrams(shipment.weightG)} · {formatVolumeFromMl(shipment.volumeMl)}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs font-medium">
                    {formatBdtFromPaisa(shipment.pricePaisa)}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={shipment.status} />
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={shipment.paymentStatus} />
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
