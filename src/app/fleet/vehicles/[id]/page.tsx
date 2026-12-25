'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { Card } from '@/components/ui/primitives';
import { ErrorState, PageSkeleton } from '@/components/ui/states';
import { StatusBadge } from '@/components/ui/status-badge';
import { PageHeader } from '@/components/ui/telemetry';
import { apiRequest } from '@/lib/api-client';
import { formatVolumeFromMl, formatWeightFromGrams } from '@/lib/format';
import { formatDate } from '@/lib/utils';
import type { VehicleRecord } from '@/types/domain';

export default function FleetVehicleDetailPage() {
  const { id } = useParams<{ id: string }>();
  const query = useQuery({
    queryKey: ['vehicle', id],
    queryFn: () => apiRequest<VehicleRecord>(`/vehicles/${id}`),
  });
  if (query.isLoading) return <PageSkeleton />;
  if (query.isError) return <ErrorState message={query.error.message} />;
  const v = query.data?.data;
  if (!v) return null;
  return (
    <div className="space-y-5">
      <PageHeader title={v.name} description={`${v.regNo} · ${v.make} ${v.model}`} actions={<div className="flex gap-2"><StatusBadge status={v.state} /><Link href="/fleet/vehicles" className="rounded-md border border-border-subtle bg-surface px-3 py-2 text-xs">Back</Link></div>} />
      <Card className="grid gap-4 text-sm sm:grid-cols-3">
        <div><p className="text-xs text-muted">Payload Capacity</p><p className="font-mono font-semibold">{formatWeightFromGrams(v.maxWeightG)}</p></div>
        <div><p className="text-xs text-muted">Cargo Volume</p><p className="font-mono font-semibold">{formatVolumeFromMl(v.maxVolumeMl)}</p></div>
        <div><p className="text-xs text-muted">Odometer</p><p className="font-mono font-semibold">{v.odometerKm.toLocaleString()} km</p></div>
        <div><p className="text-xs text-muted">Registration Expiry</p><p className="font-mono text-xs">{formatDate(v.registrationExpiry)}</p></div>
        <div><p className="text-xs text-muted">Insurance Expiry</p><p className="font-mono text-xs">{formatDate(v.insuranceExpiry)}</p></div>
        <div><p className="text-xs text-muted">Inspection Expiry</p><p className="font-mono text-xs">{formatDate(v.inspectionExpiry)}</p></div>
      </Card>
    </div>
  );
}
