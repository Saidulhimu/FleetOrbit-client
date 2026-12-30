'use client';

import { useParams } from 'next/navigation';
import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { AgentResultPanel, type AgentRunPayload } from '@/components/ai/agent-result-panel';
import { Button, Card } from '@/components/ui/primitives';
import { MapPanel } from '@/components/ui/map-panel';
import { StaleGpsIndicator } from '@/components/ui/operational';
import { ErrorState, PageSkeleton } from '@/components/ui/states';
import { StatusBadge } from '@/components/ui/status-badge';
import { PageHeader, Timeline } from '@/components/ui/telemetry';
import { useToast } from '@/components/ui/toast';
import { apiRequest } from '@/lib/api-client';
import { getErrorMessage } from '@/lib/errors';
import { formatDateTime } from '@/lib/utils';
import type { TrackingSource } from '@/types/domain';

interface TrackingPayload {
  trackingCode: string;
  status: string;
  pickupCity: string;
  dropoffCity: string;
  locationVisible: boolean;
  timeline: Array<{ toStatus: string; reason: string | null; createdAt: string }>;
  latestLocation: {
    lat: number;
    lng: number;
    source: TrackingSource;
    recordedAt: string;
    stale: boolean;
  } | null;
}

export default function CustomerTrackingPage() {
  const { shipmentId } = useParams<{ shipmentId: string }>();
  const { pushToast } = useToast();
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [summaryResult, setSummaryResult] = useState<AgentRunPayload | null>(null);

  async function handleSummarize() {
    setSummaryLoading(true);
    try {
      const res = await apiRequest<AgentRunPayload>('/ai/agents/delivery-status', {
        method: 'POST',
        body: { shipmentId },
      });
      setSummaryResult(res.data);
    } catch (error) {
      pushToast({
        variant: 'error',
        title: 'Could not summarize status',
        description: getErrorMessage(error),
      });
    } finally {
      setSummaryLoading(false);
    }
  }

  const query = useQuery({
    queryKey: ['tracking-shipment', shipmentId],
    queryFn: () => apiRequest<TrackingPayload>(`/tracking/shipments/${shipmentId}`),
    refetchInterval: 15_000,
  });

  const data = query.data?.data;
  const markers = useMemo(() => {
    if (!data?.locationVisible || !data.latestLocation) return [];
    return [
      {
        id: data.trackingCode,
        label: data.trackingCode,
        sublabel: data.latestLocation.source,
        lat: data.latestLocation.lat,
        lng: data.latestLocation.lng,
        color: (data.latestLocation.source === 'SIMULATED' ? 'orange' : 'teal') as
          | 'orange'
          | 'teal',
      },
    ];
  }, [data]);

  if (query.isLoading) return <PageSkeleton />;
  if (query.isError) return <ErrorState message={query.error.message} onRetry={() => void query.refetch()} />;
  if (!data) return null;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Tracking ${data.trackingCode}`}
        description={`${data.pickupCity} → ${data.dropoffCity}`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              disabled={summaryLoading}
              onClick={() => void handleSummarize()}
            >
              {summaryLoading ? 'Summarizing...' : 'Summarize Status'}
            </Button>
            <StatusBadge status={data.status} />
          </div>
        }
      />

      {summaryResult && (
        <AgentResultPanel
          title="Delivery Status Summary"
          result={summaryResult}
          onClose={() => setSummaryResult(null)}
        />
      )}

      {data.locationVisible && data.latestLocation ? (
        <div className="space-y-3">
          <StaleGpsIndicator
            source={data.latestLocation.source}
            stale={data.latestLocation.stale}
            recordedAt={data.latestLocation.recordedAt}
          />
          <MapPanel markers={markers} />
        </div>
      ) : (
        <Card>
          <p className="text-sm text-muted">
            Privacy gate active: precise vehicle coordinates are revealed only during the final{' '}
            <code>OUT_FOR_DELIVERY</code> leg.
          </p>
        </Card>
      )}

      <Card>
        <h2 className="mb-4 font-display text-base font-semibold text-orbit-navy">Timeline</h2>
        <Timeline
          items={data.timeline.map((evt, idx) => ({
            id: `${evt.toStatus}-${idx}`,
            title: evt.toStatus.replaceAll('_', ' '),
            subtitle: evt.reason ?? undefined,
            timestamp: formatDateTime(evt.createdAt),
            tone: evt.toStatus === 'DELIVERED' ? 'success' : 'default',
          }))}
        />
      </Card>
    </div>
  );
}
