'use client';

import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Button, Card, Field, Input, Textarea } from '@/components/ui/primitives';
import { EmptyState, ErrorState, PageSkeleton } from '@/components/ui/states';
import { PageHeader } from '@/components/ui/telemetry';
import { useToast } from '@/components/ui/toast';
import { apiRequest } from '@/lib/api-client';

interface TicketRow {
  id: string;
  subject: string;
  message: string;
  status: string;
  response: string | null;
}

export default function CustomerSupportPage() {
  const queryClient = useQueryClient();
  const { pushToast } = useToast();
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const query = useQuery({
    queryKey: ['support-tickets'],
    queryFn: () => apiRequest<TicketRow[]>('/support'),
  });

  async function submitTicket(e: React.FormEvent) {
    e.preventDefault();
    try {
      await apiRequest('/support', { method: 'POST', body: { subject, message } });
      setSubject('');
      setMessage('');
      await queryClient.invalidateQueries({ queryKey: ['support-tickets'] });
      pushToast({ variant: 'success', title: 'Support ticket submitted' });
    } catch (error) {
      pushToast({ variant: 'error', title: 'Failed', description: error instanceof Error ? error.message : 'Error' });
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Customer Support" description="Open an inquiry or complaint linked to your account." />
      <Card>
        <form onSubmit={(e) => void submitTicket(e)} className="space-y-4">
          <Field label="Subject"><Input required value={subject} onChange={(e) => setSubject(e.target.value)} /></Field>
          <Field label="Message"><Textarea required value={message} onChange={(e) => setMessage(e.target.value)} /></Field>
          <Button type="submit">Submit Ticket</Button>
        </form>
      </Card>
      {query.isLoading && <PageSkeleton />}
      {query.isError && <ErrorState message={query.error.message} />}
      {query.data && query.data.data.length === 0 && <EmptyState title="No tickets yet" description="Your submitted support requests appear here." />}
      <div className="space-y-3">
        {(query.data?.data ?? []).map((t) => (
          <Card key={t.id}>
            <div className="flex justify-between">
              <p className="font-semibold text-orbit-navy">{t.subject}</p>
              <span className="font-mono text-xs text-muted">{t.status}</span>
            </div>
            <p className="mt-1 text-sm text-muted">{t.message}</p>
            {t.response && <p className="mt-2 rounded bg-canvas p-2 text-xs text-ink"><strong>Response:</strong> {t.response}</p>}
          </Card>
        ))}
      </div>
    </div>
  );
}
