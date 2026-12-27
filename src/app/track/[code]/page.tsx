'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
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

function formatMilestone(status: string): string {
  return status
    .toLowerCase()
    .split('_')
    .map((word) => (word ? word[0]!.toUpperCase() + word.slice(1) : ''))
    .join(' ');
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
    <div className="min-h-screen bg-canvas text-ink">
      <PublicHeader />
      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <Link
          href="/track"
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-orbit-navy"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to tracking lookup
        </Link>

        {query.isLoading && <PageSkeleton />}
        {query.isError && (
          <ErrorState
            title="Shipment not found"
            message="Please double-check your tracking code and try again."
            onRetry={() => void query.refetch()}
          />
        )}

        {query.data && (
          <Card className="space-y-6 rounded-2xl p-6 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border-subtle pb-5">
              <div>
                <p className="text-xs font-medium text-muted">Tracking Code</p>
                <h1 className="mt-0.5 font-mono text-2xl font-bold text-orbit-navy">
                  {query.data.data.trackingCode}
                </h1>
                <p className="mt-1.5 text-sm text-muted">
                  {query.data.data.pickupCity} → {query.data.data.dropoffCity} ·{' '}
                  {query.data.data.packageCount} package(s) ·{' '}
                  {formatMilestone(query.data.data.serviceType)}
                </p>
              </div>
              <StatusBadge status={query.data.data.status} />
            </div>

            <div>
              <h2 className="mb-4 font-display text-base font-bold text-orbit-navy">
                Delivery Milestones
              </h2>
              <Timeline
                items={query.data.data.statusEvents.map((evt, idx) => ({
                  id: `${evt.toStatus}-${idx}`,
                  title: formatMilestone(evt.toStatus),
                  timestamp: formatDateTime(evt.createdAt),
                  tone: evt.toStatus === 'DELIVERED' ? 'success' : 'default',
                }))}
              />
            </div>

            <div className="flex items-start gap-2.5 rounded-xl bg-canvas px-4 py-3 text-xs text-muted">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-text" />
              <p>
                For your privacy, public tracking hides full street addresses, contact numbers, and
                driver details. Sign in to view your complete shipment record.
              </p>
            </div>
          </Card>
        )}
      </main>
      <PublicFooter />
    </div>
  );
}
