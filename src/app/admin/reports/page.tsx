'use client';

import { useQuery } from '@tanstack/react-query';
import { Card } from '@/components/ui/primitives';
import { ErrorState, PageSkeleton } from '@/components/ui/states';
import { MetricCard, PageHeader } from '@/components/ui/telemetry';
import { apiRequest } from '@/lib/api-client';
import { formatBdtFromPaisa } from '@/lib/format';

export default function AdminReportsPage() {
  const fleet = useQuery({
    queryKey: ['reports-fleet'],
    queryFn: () => apiRequest<{ maintenanceRecords: number; totalMaintenanceCostPaisa: string; maintenanceDueCount: number }>('/reports/fleet'),
  });
  const rev = useQuery({
    queryKey: ['reports-revenue'],
    queryFn: () => apiRequest<{ series: Array<{ date: string; netPaisa: string }> }>('/reports/revenue'),
  });

  if (fleet.isLoading || rev.isLoading) return <PageSkeleton />;
  if (fleet.isError) return <ErrorState message={fleet.error.message} />;

  return (
    <div className="space-y-6">
      <PageHeader title="Operational & Financial Reports" description="Generated live from PostgreSQL aggregations (no profit shown without expense allocation)." />
      {fleet.data && (
        <div className="grid gap-4 sm:grid-cols-3">
          <MetricCard label="Maintenance Records" value={fleet.data.data.maintenanceRecords} />
          <MetricCard label="Maintenance Spend (BDT)" value={formatBdtFromPaisa(fleet.data.data.totalMaintenanceCostPaisa)} />
          <MetricCard label="Vehicles Service Due" value={fleet.data.data.maintenanceDueCount} />
        </div>
      )}
      <Card>
        <h2 className="mb-3 font-display text-base font-semibold text-orbit-navy">Verified Online Revenue Series (BDT)</h2>
        {(rev.data?.data.series ?? []).length === 0 ? (
          <p className="py-6 text-center text-sm text-muted">No verified online payments recorded yet.</p>
        ) : (
          <ul className="divide-y divide-border-subtle text-sm">
            {rev.data?.data.series.map((row) => (
              <li key={row.date} className="flex justify-between py-2 font-mono text-xs">
                <span>{row.date}</span>
                <span className="font-semibold text-orbit-navy">{formatBdtFromPaisa(row.netPaisa)}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
