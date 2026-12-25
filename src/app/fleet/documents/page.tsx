'use client';

import { useQuery } from '@tanstack/react-query';
import { Card } from '@/components/ui/primitives';
import { ErrorState, PageSkeleton } from '@/components/ui/states';
import { PageHeader } from '@/components/ui/telemetry';
import { apiRequest } from '@/lib/api-client';
import { formatDate } from '@/lib/utils';
import type { DriverRecord, VehicleRecord } from '@/types/domain';

export default function FleetDocumentsPage() {
  const vehicles = useQuery({ queryKey: ['vehicles'], queryFn: () => apiRequest<VehicleRecord[]>('/vehicles') });
  const drivers = useQuery({ queryKey: ['drivers'], queryFn: () => apiRequest<DriverRecord[]>('/drivers') });
  if (vehicles.isLoading || drivers.isLoading) return <PageSkeleton />;
  if (vehicles.isError) return <ErrorState message={vehicles.error.message} />;
  return (
    <div className="space-y-6">
      <PageHeader title="Compliance & Document Expiries" description="Track vehicle registrations, insurance, inspections, and driver licences." />
      <Card>
        <h2 className="mb-3 font-display text-base font-semibold text-orbit-navy">Vehicle Legal Documents</h2>
        <div className="space-y-2 text-xs">
          {(vehicles.data?.data ?? []).map((v) => (
            <div key={v.id} className="flex flex-wrap justify-between border-b border-border-subtle py-2">
              <span className="font-mono font-semibold">{v.regNo}</span>
              <span className="font-mono text-muted">Reg: {formatDate(v.registrationExpiry)} · Ins: {formatDate(v.insuranceExpiry)} · Insp: {formatDate(v.inspectionExpiry)}</span>
            </div>
          ))}
        </div>
      </Card>
      <Card>
        <h2 className="mb-3 font-display text-base font-semibold text-orbit-navy">Driver Licences</h2>
        <div className="space-y-2 text-xs">
          {(drivers.data?.data ?? []).map((d) => (
            <div key={d.id} className="flex flex-wrap justify-between border-b border-border-subtle py-2">
              <span>{d.user.name} ({d.licenceClass})</span>
              <span className={`font-mono ${d.licenceExpired ? 'font-bold text-status-danger' : 'text-muted'}`}>
                Expires: {formatDate(d.licenceExpiry)} {d.licenceExpired ? '— EXPIRED' : ''}
              </span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
