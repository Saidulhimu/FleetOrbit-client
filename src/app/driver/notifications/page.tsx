'use client';

import { useQuery } from '@tanstack/react-query';
import { Card } from '@/components/ui/primitives';
import { EmptyState, ErrorState, PageSkeleton } from '@/components/ui/states';
import { PageHeader } from '@/components/ui/telemetry';
import { apiRequest } from '@/lib/api-client';
import { formatDateTime } from '@/lib/utils';
import type { NotificationRecord } from '@/types/domain';

export default function DriverNotificationsPage() {
  const query = useQuery({
    queryKey: ['notifications'],
    queryFn: () => apiRequest<{ items: NotificationRecord[]; unreadCount: number }>('/notifications'),
  });
  if (query.isLoading) return <PageSkeleton />;
  if (query.isError) return <ErrorState message={query.error.message} />;
  const items = query.data?.data.items ?? [];
  return (
    <div className="mx-auto max-w-xl space-y-5">
      <PageHeader title="Notifications" description="Assignment alerts and operational updates." />
      {items.length === 0 ? (
        <EmptyState title="No notifications" description="Alerts will appear here." />
      ) : (
        <div className="space-y-2">
          {items.map((n) => (
            <Card key={n.id}>
              <p className="text-sm font-semibold text-orbit-navy">{n.title}</p>
              <p className="mt-1 text-xs text-muted">{n.body}</p>
              <p className="mt-1 font-mono text-[10px] text-muted">{formatDateTime(n.createdAt)}</p>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
