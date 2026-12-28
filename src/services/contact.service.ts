import { apiRequest } from '@/lib/api-client';

export const contactService = {
  submitInquiry: (payload: {
    name: string;
    company?: string;
    email: string;
    phone?: string;
    topic: string;
    message: string;
  }) =>
    apiRequest<{ received: boolean; message: string }>('/contact', {
      method: 'POST',
      body: payload,
    }),
};
