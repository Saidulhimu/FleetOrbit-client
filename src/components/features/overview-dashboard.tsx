'use client';

import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertTriangle, Package, Route, Truck, Wallet } from 'lucide-react';
import { Card } from '@/components/ui/primitives';
import { ErrorState, PageSkeleton } from '@/components/ui/states';
import { MetricCard, PageHeader } from '@/components/ui/telemetry';
import { apiRequest } from '@/lib/api-client';
import { formatBdtFromPaisa } from '@/lib/format';

interface OverviewPayload {
  shipments: { total: number; delivered: number; unassigned: number };
  trips: { active: number };
  fleet: { totalVehicles: number; maintenanceVehicles: number; activeVehicles: number; totalDrivers: number };
  exceptions: { open: number };
  revenue: { currency: string; verifiedOnlinePaisa: string; codSettledPaisa: string; totalVerifiedPaisa: string };
}

interface OperationsPayload {
  shipmentsByStatus: Array<{ status: string; count: number }>;
  tripsByStatus: Array<{ status: string; count: number }>;
}

export function OverviewDashboard({
  title,
  description,
  showRevenue = false,
}: {
  title: string;
  description: string;
  showRevenue?: boolean;
}) {
  const overview = useQuery({
    queryKey: ['reports-overview'],
    queryFn: () => apiRequest<OverviewPayload>('/reports/overview'),
  });

  const ops = useQuery({
    queryKey: ['reports-operations'],
    queryFn: () => apiRequest<OperationsPayload>('/reports/operations'),
  });

  const shipmentChartData = useMemo(
    () =>
      (ops.data?.data.shipmentsByStatus ?? []).map((row) => ({
        ...row,
        label: row.status.replaceAll('_', ' '),
      })),
    [ops.data],
  );

  const tripChartData = useMemo(
    () =>
      (ops.data?.data.tripsByStatus ?? []).map((row) => ({
        ...row,
        label: row.status.replaceAll('_', ' '),
      })),
    [ops.data],
  );

  if (overview.isLoading) return <PageSkeleton />;
  if (overview.isError) {
    return <ErrorState message={overview.error.message} onRetry={() => void overview.refetch()} />;
  }

  const data = overview.data?.data;
  if (!data) return null;

  return (
    <div className="space-y-6">
      <PageHeader title={title} description={description} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          label="Total Shipments"
          value={data.shipments.total}
          sublabel={`${data.shipments.delivered} delivered · ${data.shipments.unassigned} unassigned`}
          icon={Package}
        />
        <MetricCard
          label="Active Trips"
          value={data.trips.active}
          sublabel={`${data.exceptions.open} open exception(s)`}
          icon={Route}
        />
        <MetricCard
          label="Fleet Readiness"
          value={`${data.fleet.activeVehicles}/${data.fleet.totalVehicles}`}
          sublabel={`${data.fleet.maintenanceVehicles} locked in maintenance · ${data.fleet.totalDrivers} drivers`}
          icon={Truck}
        />
        {showRevenue ? (
          <MetricCard
            label="Verified Revenue (BDT)"
            value={formatBdtFromPaisa(data.revenue.totalVerifiedPaisa)}
            sublabel={`Online ${formatBdtFromPaisa(data.revenue.verifiedOnlinePaisa)} · COD ${formatBdtFromPaisa(data.revenue.codSettledPaisa)}`}
            icon={Wallet}
          />
        ) : (
          <MetricCard
            label="Open Exceptions"
            value={data.exceptions.open}
            sublabel="Issues awaiting ops resolution"
            icon={AlertTriangle}
          />
        )}
      </div>

      {ops.isError && (
        <ErrorState message={ops.error.message} onRetry={() => void ops.refetch()} />
      )}

      {ops.data && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <h2 className="mb-4 font-display text-base font-semibold text-orbit-navy">
              Shipments by Status
            </h2>
            {shipmentChartData.length === 0 ? (
              <p className="py-10 text-center text-sm text-muted">No shipment data recorded yet.</p>
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={shipmentChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="label" tick={{ fontSize: 10 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#0B1B33" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </Card>

          <Card>
            <h2 className="mb-4 font-display text-base font-semibold text-orbit-navy">
              Trips by Status
            </h2>
            {tripChartData.length === 0 ? (
              <p className="py-10 text-center text-sm text-muted">No trip data recorded yet.</p>
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={tripChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="label" tick={{ fontSize: 10 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#C2410C" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}
