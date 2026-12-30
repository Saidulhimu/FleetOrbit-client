'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  AlertTriangle,
  FileCheck2,
  Package,
  Route,
  ShieldCheck,
  Truck,
  UserPlus,
  Users,
  Wallet,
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
import { useOrbitAi } from '@/components/ai/orbit-ai-context';
import { Button, Card } from '@/components/ui/primitives';
import { ErrorState, PageSkeleton } from '@/components/ui/states';
import { StatusBadge } from '@/components/ui/status-badge';
import { PageHeader } from '@/components/ui/telemetry';
import { apiRequest } from '@/lib/api-client';
import { formatBdtFromPaisa } from '@/lib/format';
import { formatDateTime } from '@/lib/utils';
import type { ShipmentRecord } from '@/types/domain';

interface OverviewPayload {
  shipments: { total: number; delivered: number; unassigned: number };
  trips: { active: number };
  fleet: {
    totalVehicles: number;
    maintenanceVehicles: number;
    activeVehicles: number;
    totalDrivers: number;
  };
  exceptions: { open: number };
  revenue: {
    currency: string;
    verifiedOnlinePaisa: string;
    codSettledPaisa: string;
    totalVerifiedPaisa: string;
  };
}

interface OperationsPayload {
  shipmentsByStatus: Array<{ status: string; count: number }>;
  tripsByStatus: Array<{ status: string; count: number }>;
}

interface UserSummaryRow {
  id: string;
  role: string;
  isActive: boolean;
}

interface InvitationRow {
  id: string;
  acceptedAt: string | null;
}

interface AuditLogRow {
  id: string;
  action: string;
  resourceType: string;
  createdAt: string;
  actor?: { name: string; role: string } | null;
}

export default function AdminDashboardPage() {
  const { openAgent } = useOrbitAi();

  const overviewQuery = useQuery({
    queryKey: ['reports-overview'],
    queryFn: () => apiRequest<OverviewPayload>('/reports/overview'),
  });

  const opsQuery = useQuery({
    queryKey: ['reports-operations'],
    queryFn: () => apiRequest<OperationsPayload>('/reports/operations'),
  });

  const shipmentsQuery = useQuery({
    queryKey: ['admin-recent-shipments'],
    queryFn: () => apiRequest<ShipmentRecord[]>('/shipments?limit=6'),
  });

  const usersQuery = useQuery({
    queryKey: ['admin-users-summary'],
    queryFn: () => apiRequest<UserSummaryRow[]>('/users?limit=100'),
  });

  const invitesQuery = useQuery({
    queryKey: ['staff-invitations'],
    queryFn: () => apiRequest<InvitationRow[]>('/users/invitations'),
  });

  const auditQuery = useQuery({
    queryKey: ['admin-recent-audit'],
    queryFn: () => apiRequest<AuditLogRow[]>('/audit-logs?limit=6'),
  });

  const shipmentChartData = useMemo(
    () =>
      (opsQuery.data?.data.shipmentsByStatus ?? []).map((row) => ({
        ...row,
        label: row.status.replaceAll('_', ' '),
      })),
    [opsQuery.data],
  );

  const tripChartData = useMemo(
    () =>
      (opsQuery.data?.data.tripsByStatus ?? []).map((row) => ({
        ...row,
        label: row.status.replaceAll('_', ' '),
      })),
    [opsQuery.data],
  );

  if (overviewQuery.isLoading) return <PageSkeleton />;
  if (overviewQuery.isError) {
    return (
      <ErrorState
        message={overviewQuery.error.message}
        onRetry={() => void overviewQuery.refetch()}
      />
    );
  }

  const data = overviewQuery.data?.data;
  if (!data) return null;

  const recentShipments = shipmentsQuery.data?.data ?? [];
  const users = usersQuery.data?.data ?? [];
  const activeUsers = users.filter((u) => u.isActive).length;
  const suspendedUsers = users.filter((u) => !u.isActive).length;
  const pendingInvites = (invitesQuery.data?.data ?? []).filter((i) => !i.acceptedAt).length;
  const auditLogs = auditQuery.data?.data ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin Control Overview"
        description="System-wide operations, team access, compliance status, and verified BDT revenue."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => openAgent({ agent: 'dispatch-fit' })}
            >
              <Truck className="h-3.5 w-3.5 text-electric-blue" />
              Load Fit Agent
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => openAgent({ agent: 'maintenance-brief' })}
            >
              <FileCheck2 className="h-3.5 w-3.5 text-signal-orange" />
              Readiness Brief
            </Button>
            <Link
              href="/admin/staff-invitations"
              className="inline-flex h-9 items-center gap-1.5 rounded-md bg-orbit-navy px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#142c52]"
            >
              <UserPlus className="h-3.5 w-3.5" />
              Invite Staff
            </Link>
          </div>
        }
      />

      {/* KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-4">
          <div className="flex items-center justify-between text-xs font-medium text-muted">
            <span>Total Shipments</span>
            <Package className="h-4 w-4 text-slate-400" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-orbit-navy">
            {data.shipments.total}
          </p>
          <p className="mt-0.5 text-[11px] text-muted">
            {data.shipments.delivered} delivered · {data.shipments.unassigned} unassigned
          </p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between text-xs font-medium text-muted">
            <span>Active Trips</span>
            <Route className="h-4 w-4 text-slate-400" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-orbit-navy">
            {data.trips.active}
          </p>
          <p className="mt-0.5 text-[11px] text-muted">
            {data.exceptions.open} open exception(s)
          </p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between text-xs font-medium text-muted">
            <span>Fleet Readiness</span>
            <Truck className="h-4 w-4 text-slate-400" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-orbit-navy">
            {data.fleet.activeVehicles}/{data.fleet.totalVehicles}
          </p>
          <p className="mt-0.5 text-[11px] text-muted">
            {data.fleet.maintenanceVehicles} in maintenance · {data.fleet.totalDrivers} drivers
          </p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between text-xs font-medium text-muted">
            <span>Verified Revenue</span>
            <Wallet className="h-4 w-4 text-slate-400" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-orbit-navy">
            {formatBdtFromPaisa(data.revenue.totalVerifiedPaisa)}
          </p>
          <p className="mt-0.5 text-[11px] text-muted">
            Online {formatBdtFromPaisa(data.revenue.verifiedOnlinePaisa)} · COD{' '}
            {formatBdtFromPaisa(data.revenue.codSettledPaisa)}
          </p>
        </Card>
      </div>

      {/* Main Executive Grid */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left: Recent Shipments + Charts */}
        <div className="space-y-5 lg:col-span-7">
          <Card className="overflow-x-auto p-0">
            <div className="flex items-center justify-between border-b border-border-subtle px-5 py-3.5">
              <div>
                <h2 className="font-display text-sm font-semibold text-orbit-navy">
                  Recent Shipments
                </h2>
                <p className="text-[11px] text-muted">Latest commercial orders across the network</p>
              </div>
              <Link
                href="/admin/shipments"
                className="text-xs font-medium text-electric-blue hover:underline"
              >
                All shipments →
              </Link>
            </div>
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border-subtle bg-canvas text-[11px] font-semibold uppercase tracking-wide text-muted">
                <tr>
                  <th className="px-5 py-2.5">Tracking</th>
                  <th className="px-5 py-2.5">Route</th>
                  <th className="px-5 py-2.5">Amount</th>
                  <th className="px-5 py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {recentShipments.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-5 py-8 text-center text-muted">
                      No shipments recorded yet.
                    </td>
                  </tr>
                ) : (
                  recentShipments.map((s) => (
                    <tr key={s.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3">
                        <Link
                          href={`/admin/shipments/${s.id}`}
                          className="font-mono font-semibold text-orbit-navy hover:underline"
                        >
                          {s.trackingCode}
                        </Link>
                        <p className="text-[11px] text-muted">{s.receiverName}</p>
                      </td>
                      <td className="px-5 py-3 text-slate-700">
                        {s.pickupCity} → {s.dropoffCity}
                      </td>
                      <td className="px-5 py-3 font-mono text-slate-700">
                        {formatBdtFromPaisa(s.pricePaisa)}
                      </td>
                      <td className="px-5 py-3">
                        <StatusBadge status={s.status} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </Card>

          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <h2 className="mb-3 font-display text-sm font-semibold text-orbit-navy">
                Shipments by Status
              </h2>
              {shipmentChartData.length === 0 ? (
                <p className="py-8 text-center text-xs text-muted">No data yet.</p>
              ) : (
                <div className="h-44 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={shipmentChartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                      <XAxis dataKey="label" tick={{ fontSize: 9 }} interval={0} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 10 }} width={24} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#0B1B33" radius={[3, 3, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </Card>

            <Card>
              <h2 className="mb-3 font-display text-sm font-semibold text-orbit-navy">
                Trips by Status
              </h2>
              {tripChartData.length === 0 ? (
                <p className="py-8 text-center text-xs text-muted">No data yet.</p>
              ) : (
                <div className="h-44 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={tripChartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                      <XAxis dataKey="label" tick={{ fontSize: 9 }} interval={0} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 10 }} width={24} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#C2410C" radius={[3, 3, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </Card>
          </div>
        </div>

        {/* Right: Team Access, Operational Watch & Audit Feed */}
        <div className="space-y-5 lg:col-span-5">
          <Card className="space-y-3">
            <div className="flex items-center justify-between border-b border-border-subtle pb-3">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-slate-400" />
                <h2 className="font-display text-sm font-semibold text-orbit-navy">
                  Team &amp; Access Snapshot
                </h2>
              </div>
              <Link href="/admin/users" className="text-xs font-medium text-electric-blue hover:underline">
                Manage →
              </Link>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className="rounded-md border border-border-subtle bg-canvas py-2.5">
                <p className="font-mono text-base font-bold text-orbit-navy">{activeUsers}</p>
                <p className="text-[10px] text-muted">Active Users</p>
              </div>
              <div className="rounded-md border border-border-subtle bg-canvas py-2.5">
                <p className="font-mono text-base font-bold text-status-warning">{pendingInvites}</p>
                <p className="text-[10px] text-muted">Pending Invites</p>
              </div>
              <div className="rounded-md border border-border-subtle bg-canvas py-2.5">
                <p className="font-mono text-base font-bold text-slate-700">{suspendedUsers}</p>
                <p className="text-[10px] text-muted">Suspended</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 text-[11px]">
              <Link
                href="/admin/staff-invitations"
                className="rounded border border-border-subtle bg-slate-50 px-2.5 py-1 font-medium text-orbit-navy hover:bg-slate-100"
              >
                Staff Invitations →
              </Link>
              <Link
                href="/admin/roles-permissions"
                className="rounded border border-border-subtle bg-slate-50 px-2.5 py-1 font-medium text-orbit-navy hover:bg-slate-100"
              >
                Roles &amp; Permissions →
              </Link>
            </div>
          </Card>

          <Card className="space-y-3">
            <div className="flex items-center justify-between border-b border-border-subtle pb-3">
              <div className="flex items-center gap-2">
                {data.exceptions.open > 0 || data.fleet.maintenanceVehicles > 0 ? (
                  <AlertTriangle className="h-4 w-4 text-status-warning" />
                ) : (
                  <ShieldCheck className="h-4 w-4 text-emerald-text" />
                )}
                <h2 className="font-display text-sm font-semibold text-orbit-navy">
                  Operational Shortcuts
                </h2>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {[
                { label: 'Pricing Tariffs', href: '/admin/pricing' },
                { label: 'Payments', href: '/admin/payments' },
                { label: 'Refunds', href: '/admin/refunds' },
                { label: 'Reports', href: '/admin/reports' },
                { label: 'Maintenance', href: '/admin/maintenance' },
                { label: 'System Settings', href: '/admin/settings' },
              ].map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="rounded-md border border-border-subtle bg-canvas px-3 py-2 font-medium text-orbit-navy transition-colors hover:bg-slate-100"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </Card>

          <Card className="space-y-3">
            <div className="flex items-center justify-between border-b border-border-subtle pb-3">
              <h2 className="font-display text-sm font-semibold text-orbit-navy">
                Recent Audit Activity
              </h2>
              <Link
                href="/admin/audit-logs"
                className="text-xs font-medium text-electric-blue hover:underline"
              >
                View all →
              </Link>
            </div>
            {auditLogs.length === 0 ? (
              <p className="py-4 text-center text-xs text-muted">No recent audit records.</p>
            ) : (
              <ul className="divide-y divide-border-subtle text-xs">
                {auditLogs.map((log) => (
                  <li key={log.id} className="flex items-start justify-between gap-2 py-2">
                    <div className="min-w-0">
                      <p className="truncate font-medium text-orbit-navy">
                        {log.action.replaceAll('_', ' ')}
                      </p>
                      <p className="truncate text-[10px] text-muted">
                        {log.actor?.name ?? 'System'} · {log.resourceType}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-[10px] text-muted">
                      {formatDateTime(log.createdAt)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
