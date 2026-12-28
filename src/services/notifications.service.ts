import { apiRequest } from '@/lib/api-client';
import type { NotificationRecord } from '@/types/domain';

export const notificationsService = {
  list: () =>
    apiRequest<{ items: NotificationRecord[]; unreadCount: number }>('/notifications'),

  markRead: (id: string) =>
    apiRequest(`/notifications/${id}/read`, { method: 'PATCH' }),

  markAllRead: () =>
    apiRequest('/notifications/read-all', { method: 'POST' }),
};
