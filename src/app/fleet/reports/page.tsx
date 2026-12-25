'use client';

import { useQuery } from '@tanstack/react-query';
import { Card } from '@/components/ui/primitives';
import { ErrorState, PageSkeleton } from '@/components/ui/states';
import { MetricCard, PageHeader } from '@/components/ui/telemetry';
import { apiRequest } from '@/lib/api-client';
import { formatBdtFromPaisa } from '@/lib/format';
import { formatDate } from '@/lib/utils';

interface FleetReportPayload {
  vehiclesByState: Array<{ state: string; count: number }>;
  maintenanceRecords: number;
  totalMaintenanceCostPaisa: string;
  maintenanceDueCount: number;
  currency: string;
}

interface DriverReportRow {
  id: string;
  name: string;
  licenceNo: string;
  licenceClass: string;
  licenceExpiry: string;
  dutyState: string;
  completedTrips: number;
  activeTrips: number;
}

export default function FleetReportsPage() {
  const fleet = useQuery({
    queryKey: ['reports-fleet'],
    queryFn: () => apiRequest<FleetReportPayload>('/reports/fleet'),
  });
  const drivers = useQuery({
    queryKey: ['reports-drivers'],
    queryFn: () => apiRequest<DriverReportRow[]>('/reports/drivers'),
  });

  if (fleet.isLoading || drivers.isLoading) return <PageSkeleton />;
  if (fleet.isError) return <ErrorState message={fleet.error.message} onRetry={() => void fleet.refetch()} />;
  if (drivers.isError) return <ErrorState message={drivers.error.message} onRetry={() => void drivers.refetch()} />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Fleet Utilization & Maintenance Reports"
        description="Role-scoped operational analytics from live database records (no revenue/financial fields exposed)."
      />

      {fleet.data && (
        <div className="grid gap-4 sm:grid-cols-3">
          <MetricCard label="Maintenance Records" value={fleet.data.data.maintenanceRecords} />
          <MetricCard label="Maintenance Spend (BDT)" value={formatBdtFromPaisa(fleet.data.data.totalMaintenanceCostPaisa)} />
          <MetricCard label="Vehicles Service Due" value={fleet.data.data.maintenanceDueCount} />
        </div>
      )}

      {fleet.data && (
        <Card>
          <h2 className="mb-3 font-display text-base font-semibold text-orbit-navy">Vehicles by Operational State</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            {fleet.data.data.vehiclesByState.map((row) => (
              <div key={row.state} className="rounded-md border border-border-subtle bg-canvas p-3">
                <p className="font-mono text-xs text-muted">{row.state}</p>
                <p className="mt-1 font-mono text-2xl font-bold text-orbit-navy">{row.count}</p>
              </div>
            ))}
          </div>
        </Card>
      )}

      <Card className="overflow-x-auto p-0">
        <div className="border-b border-border-subtle px-4 py-3">
          <h2 className="font-display text-base font-semibold text-orbit-navy">Driver Activity &amp; Compliance</h2>
        </div>
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border-subtle bg-canvas text-xs uppercase text-muted">
            <tr>
              <th className="px-4 py-3">Driver</th>
              <th className="px-4 py-3">Licence</th>
              <th className="px-4 py-3">Expiry</th>
              <th className="px-4 py-3">Active</th>
              <th className="px-4 py-3">Completed</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {(drivers.data?.data ?? []).map((row) => (
              <tr key={row.id}>
                <td className="px-4 py-3 font-medium text-orbit-navy">{row.name}</td>
                <td className="px-4 py-3 font-mono text-xs">{row.licenceNo} ({row.licenceClass})</td>
                <td className="px-4 py-3 font-mono text-xs">{formatDate(row.licenceExpiry)}</td>
                <td className="px-4 py-3 font-mono text-xs">{row.activeTrips}</td>
                <td className="px-4 py-3 font-mono text-xs">{row.completedTrips}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
