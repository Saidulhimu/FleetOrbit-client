'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { PublicFooter, PublicHeader } from '@/components/layout/public-shell';
import { Card } from '@/components/ui/primitives';
import { ErrorState, PageSkeleton } from '@/components/ui/states';
import { StatusBadge } from '@/components/ui/status-badge';
import { Timeline } from '@/components/ui/telemetry';
import { apiRequest } from '@/lib/api-client';
import { formatDateTime } from '@/lib/utils';

interface PublicTrackPayload {
  trackingCode: string;
  status: string;
  serviceType: string;
  pickupCity: string;
  dropoffCity: string;
  packageCount: number;
  deliveredAt: string | null;
  updatedAt: string;
  statusEvents: Array<{ toStatus: string; createdAt: string }>;
}

export default function TrackResultPage() {
  const params = useParams<{ code: string }>();
  const code = decodeURIComponent(params.code ?? '');

  const query = useQuery({
    queryKey: ['public-track', code],
    queryFn: () => apiRequest<PublicTrackPayload>(`/track/${encodeURIComponent(code)}`),
    enabled: code.length > 0,
  });

  return (
    <div className="min-h-screen bg-canvas">
      <PublicHeader />
      <main className="mx-auto max-w-3xl px-6 py-12">
        <Link href="/track" className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
          <ArrowLeft className="h-4 w-4" />
          Back to lookup
        </Link>

        {query.isLoading && <PageSkeleton />}
        {query.isError && (
          <ErrorState
            title="Shipment not found"
            message={query.error.message}
            onRetry={() => void query.refetch()}
          />
        )}

        {query.data && (
          <Card className="space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border-subtle pb-4">
              <div>
                <p className="font-mono text-xs text-muted">Tracking Code</p>
                <h1 className="font-mono text-2xl font-bold text-orbit-navy">
                  {query.data.data.trackingCode}
                </h1>
                <p className="mt-1 text-sm text-muted">
                  {query.data.data.pickupCity} → {query.data.data.dropoffCity} ·{' '}
                  {query.data.data.packageCount} package(s) · {query.data.data.serviceType}
                </p>
              </div>
              <StatusBadge status={query.data.data.status} />
            </div>

            <div>
              <h2 className="mb-4 font-display text-base font-semibold text-orbit-navy">
                Milestone Timeline
              </h2>
              <Timeline
                items={query.data.data.statusEvents.map((evt, idx) => ({
                  id: `${evt.toStatus}-${idx}`,
                  title: evt.toStatus.replaceAll('_', ' '),
                  timestamp: formatDateTime(evt.createdAt),
                  tone: evt.toStatus === 'DELIVERED' ? 'success' : 'default',
                }))}
              />
            </div>

            <p className="rounded-md bg-canvas px-3 py-2 text-xs text-muted">
              Privacy notice: Public tracking hides full street addresses, contact numbers, and
              driver details. Sign in to view your full shipment record.
            </p>
          </Card>
        )}
      </main>
      <PublicFooter />
    </div>
  );
}
