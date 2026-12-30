'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  AlertTriangle,
  ArrowRight,
  FileCheck2,
  Plus,
  Truck,
  Wallet,
  Wrench,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AgentResultPanel, type AgentRunPayload } from '@/components/ai/agent-result-panel';
import { Button, Card } from '@/components/ui/primitives';
import { ErrorState, PageSkeleton } from '@/components/ui/states';
import { StatusBadge } from '@/components/ui/status-badge';
import { PageHeader } from '@/components/ui/telemetry';
import { useToast } from '@/components/ui/toast';
import { apiRequest } from '@/lib/api-client';
import { getErrorMessage } from '@/lib/errors';
import { formatBdtFromPaisa } from '@/lib/format';
import { formatDate } from '@/lib/utils';
import type { DriverRecord, MaintenanceRecord, VehicleRecord } from '@/types/domain';

interface FleetReportPayload {
  vehiclesByState: Array<{ state: string; count: number }>;
  maintenanceRecords: number;
  totalMaintenanceCostPaisa: string;
  maintenanceDueCount: number;
  currency: string;
}

interface PendingRenewalRow {
  id: string;
  driverId: string;
  driverName: string;
}

export default function FleetDashboardPage() {
  const { pushToast } = useToast();
  const [briefLoading, setBriefLoading] = useState(false);
  const [briefResult, setBriefResult] = useState<AgentRunPayload | null>(null);

  async function handleGenerateBrief() {
    setBriefLoading(true);
    try {
      const res = await apiRequest<AgentRunPayload>('/ai/agents/maintenance-brief', {
        method: 'POST',
      });
      setBriefResult(res.data);
    } catch (error) {
      pushToast({
        variant: 'error',
        title: 'Could not generate brief',
        description: getErrorMessage(error),
      });
    } finally {
      setBriefLoading(false);
    }
  }

  const reportQuery = useQuery({
    queryKey: ['reports-fleet'],
    queryFn: () => apiRequest<FleetReportPayload>('/reports/fleet'),
  });

  const vehiclesQuery = useQuery({
    queryKey: ['vehicles'],
    queryFn: () => apiRequest<VehicleRecord[]>('/vehicles?limit=50'),
  });

  const driversQuery = useQuery({
    queryKey: ['drivers'],
    queryFn: () => apiRequest<DriverRecord[]>('/drivers?limit=50'),
  });

  const maintenanceQuery = useQuery({
    queryKey: ['maintenance'],
    queryFn: () => apiRequest<MaintenanceRecord[]>('/maintenance?limit=20'),
  });

  const renewalsQuery = useQuery({
    queryKey: ['pending-licence-renewals'],
    queryFn: () => apiRequest<PendingRenewalRow[]>('/drivers/licence-renewals/pending'),
    retry: 0,
  });

  const chartData = useMemo(
    () =>
      (reportQuery.data?.data.vehiclesByState ?? []).map((row) => ({
        ...row,
        label: row.state.replaceAll('_', ' '),
      })),
    [reportQuery.data],
  );

  if (reportQuery.isLoading || vehiclesQuery.isLoading) return <PageSkeleton />;
  if (reportQuery.isError) {
    return (
      <ErrorState
        message={reportQuery.error.message}
        onRetry={() => void reportQuery.refetch()}
      />
    );
  }

  const report = reportQuery.data?.data;
  const vehicles = vehiclesQuery.data?.data ?? [];
  const drivers = driversQuery.data?.data ?? [];
  const maintenance = maintenanceQuery.data?.data ?? [];
  const pendingRenewals = renewalsQuery.data?.data ?? [];

  const activeVehicles = vehicles.filter((v) => v.state === 'ACTIVE').length;
  const inMaintenanceCount = vehicles.filter((v) => v.state === 'IN_MAINTENANCE').length;
  const nowMs = Date.now();
  const expiredLicences = drivers.filter((d) => new Date(d.licenceExpiry).getTime() <= nowMs);
  const expiringSoonLicences = drivers.filter((d) => {
    const days = Math.ceil((new Date(d.licenceExpiry).getTime() - nowMs) / (1000 * 60 * 60 * 24));
    return days > 0 && days <= 30;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Fleet Readiness Overview"
        description="Vehicle availability, maintenance schedules, service costs, and driver licence compliance."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              disabled={briefLoading}
              onClick={() => void handleGenerateBrief()}
            >
              <FileCheck2 className="h-3.5 w-3.5" />
              {briefLoading ? 'Generating...' : 'Generate Brief'}
            </Button>
            <Link
              href="/fleet/maintenance"
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border-subtle bg-surface px-3.5 text-xs font-medium text-orbit-navy transition-colors hover:bg-slate-50"
            >
              <Wrench className="h-3.5 w-3.5 text-slate-500" />
              Maintenance
            </Link>
            <Link
              href="/fleet/vehicles/new"
              className="inline-flex h-9 items-center gap-1.5 rounded-md bg-orbit-navy px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#142c52]"
            >
              <Plus className="h-3.5 w-3.5" />
              Register Vehicle
            </Link>
          </div>
        }
      />

      {briefResult && (
        <AgentResultPanel
          title="Maintenance & Exception Brief"
          result={briefResult}
          onClose={() => setBriefResult(null)}
          action={
            <Link
              href="/fleet/maintenance"
              className="text-xs font-medium text-electric-blue hover:underline"
            >
              Open Maintenance →
            </Link>
          }
        />
      )}

      {/* KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-4">
          <div className="flex items-center justify-between text-xs font-medium text-muted">
            <span>Active Vehicles</span>
            <Truck className="h-4 w-4 text-slate-400" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-orbit-navy">
            {activeVehicles}/{vehicles.length}
          </p>
          <p className="mt-0.5 text-[11px] text-muted">Ready for dispatch scheduling</p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between text-xs font-medium text-muted">
            <span>In Maintenance</span>
            <Wrench className="h-4 w-4 text-slate-400" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-orbit-navy">
            {inMaintenanceCount}
          </p>
          <p className="mt-0.5 text-[11px] text-muted">
            {report?.maintenanceDueCount ?? 0} vehicle(s) service due
          </p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between text-xs font-medium text-muted">
            <span>Maintenance Cost</span>
            <Wallet className="h-4 w-4 text-slate-400" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-orbit-navy">
            {formatBdtFromPaisa(report?.totalMaintenanceCostPaisa ?? '0')}
          </p>
          <p className="mt-0.5 text-[11px] text-muted">
            {report?.maintenanceRecords ?? 0} service record(s)
          </p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between text-xs font-medium text-muted">
            <span>Licence Alerts</span>
            {expiredLicences.length > 0 ? (
              <AlertTriangle className="h-4 w-4 text-status-danger" />
            ) : (
              <FileCheck2 className="h-4 w-4 text-slate-400" />
            )}
          </div>
          <p
            className={`mt-2 font-display text-2xl font-bold ${
              expiredLicences.length > 0 ? 'text-status-danger' : 'text-orbit-navy'
            }`}
          >
            {expiredLicences.length + pendingRenewals.length}
          </p>
          <p className="mt-0.5 text-[11px] text-muted">
            {expiredLicences.length} expired · {pendingRenewals.length} pending renewal
          </p>
        </Card>
      </div>

      {/* Main 2-Column Workspace */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left: Fleet Registry & State Chart */}
        <div className="space-y-5 lg:col-span-7">
          <Card className="overflow-x-auto p-0">
            <div className="flex items-center justify-between border-b border-border-subtle px-5 py-3.5">
              <div>
                <h2 className="font-display text-sm font-semibold text-orbit-navy">
                  Vehicle Registry Snapshot
                </h2>
                <p className="text-[11px] text-muted">Current odometer &amp; operational state</p>
              </div>
              <Link
                href="/fleet/vehicles"
                className="text-xs font-medium text-electric-blue hover:underline"
              >
                All vehicles →
              </Link>
            </div>
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border-subtle bg-canvas text-[11px] font-semibold uppercase tracking-wide text-muted">
                <tr>
                  <th className="px-5 py-2.5">Vehicle</th>
                  <th className="px-5 py-2.5">Capacity</th>
                  <th className="px-5 py-2.5">Odometer</th>
                  <th className="px-5 py-2.5">State</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {vehicles.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-5 py-8 text-center text-muted">
                      No vehicles registered yet.
                    </td>
                  </tr>
                ) : (
                  vehicles.slice(0, 6).map((v) => (
                    <tr key={v.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3">
                        <Link
                          href={`/fleet/vehicles/${v.id}`}
                          className="font-semibold text-orbit-navy hover:underline"
                        >
                          {v.name}
                        </Link>
                        <p className="font-mono text-[10px] text-muted">{v.regNo}</p>
                      </td>
                      <td className="px-5 py-3 font-mono text-slate-600">
                        {(v.maxWeightG / 1000).toLocaleString()} kg ·{' '}
                        {(v.maxVolumeMl / 1000).toLocaleString()} L
                      </td>
                      <td className="px-5 py-3 font-mono text-slate-600">
                        {v.odometerKm.toLocaleString()} km
                      </td>
                      <td className="px-5 py-3">
                        <StatusBadge status={v.state} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </Card>

          <Card>
            <h2 className="mb-3 font-display text-sm font-semibold text-orbit-navy">
              Vehicles by State
            </h2>
            {chartData.length === 0 ? (
              <p className="py-6 text-center text-xs text-muted">No vehicle state data yet.</p>
            ) : (
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis dataKey="label" tick={{ fontSize: 10 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 10 }} width={24} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#0B1B33" radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </Card>
        </div>

        {/* Right: Driver Licences & Recent Maintenance */}
        <div className="space-y-5 lg:col-span-5">
          <Card className="space-y-3">
            <div className="flex items-center justify-between border-b border-border-subtle pb-3">
              <div>
                <h2 className="font-display text-sm font-semibold text-orbit-navy">
                  Driver Licence Compliance
                </h2>
                <p className="text-[11px] text-muted">
                  {drivers.length} driver(s) · {expiringSoonLicences.length} expiring within 30d
                </p>
              </div>
              <Link
                href="/fleet/drivers"
                className="text-xs font-medium text-electric-blue hover:underline"
              >
                Manage →
              </Link>
            </div>

            {drivers.length === 0 ? (
              <p className="rounded-md bg-canvas px-3 py-6 text-center text-xs text-muted">
                No driver licence profiles recorded yet.
              </p>
            ) : (
              <div className="space-y-2">
                {drivers.slice(0, 5).map((d) => {
                  const days = Math.ceil(
                    (new Date(d.licenceExpiry).getTime() - nowMs) / (1000 * 60 * 60 * 24),
                  );
                  const expired = days <= 0;
                  const soon = days > 0 && days <= 30;
                  return (
                    <div
                      key={d.id}
                      className="flex items-center justify-between gap-2 rounded-md border border-border-subtle bg-canvas px-3 py-2.5 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium text-orbit-navy">{d.user.name}</p>
                        <p className="font-mono text-[10px] text-muted">
                          {d.licenceNo} · {d.licenceClass}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          expired
                            ? 'bg-red-50 text-status-danger'
                            : soon
                              ? 'bg-amber-50 text-status-warning'
                              : 'bg-emerald-50 text-emerald-text'
                        }`}
                      >
                        {expired ? 'Expired' : `Exp ${formatDate(d.licenceExpiry)}`}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            {pendingRenewals.length > 0 && (
              <Link
                href="/fleet/drivers"
                className="flex items-center justify-between rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-950 hover:bg-amber-100/70"
              >
                <span>{pendingRenewals.length} renewal request(s) awaiting review</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </Card>

          <Card className="space-y-3">
            <div className="flex items-center justify-between border-b border-border-subtle pb-3">
              <h2 className="font-display text-sm font-semibold text-orbit-navy">
                Recent Maintenance
              </h2>
              <Link
                href="/fleet/maintenance"
                className="text-xs font-medium text-electric-blue hover:underline"
              >
                View all →
              </Link>
            </div>
            {maintenance.length === 0 ? (
              <p className="rounded-md bg-canvas px-3 py-6 text-center text-xs text-muted">
                No maintenance records logged yet.
              </p>
            ) : (
              <div className="space-y-2">
                {maintenance.slice(0, 4).map((item) => (
                  <Link
                    key={item.id}
                    href={`/fleet/maintenance/${item.id}`}
                    className="flex items-center justify-between gap-2 rounded-md border border-border-subtle bg-canvas px-3 py-2.5 text-xs transition-colors hover:bg-slate-100/80"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-orbit-navy">
                        {item.vehicle?.name ?? 'Vehicle'} · {item.type}
                      </p>
                      <p className="truncate text-[11px] text-muted">{item.description}</p>
                    </div>
                    <StatusBadge status={item.state} />
                  </Link>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
