'use client';

import { useState } from 'react';
import { Button, Card, Field, Input, Select, Textarea } from '@/components/ui/primitives';
import { PageHeader } from '@/components/ui/telemetry';
import { useToast } from '@/components/ui/toast';
import { apiRequest } from '@/lib/api-client';

export default function DriverReportIssuePage() {
  const { pushToast } = useToast();
  const [type, setType] = useState('BREAKDOWN');
  const [description, setDescription] = useState('');
  const [shipmentId, setShipmentId] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      await apiRequest('/exceptions', {
        method: 'POST',
        body: { type, description, shipmentId: shipmentId || undefined },
      });
      setDescription('');
      pushToast({ variant: 'success', title: 'Issue reported to dispatch' });
    } catch (error) {
      pushToast({ variant: 'error', title: 'Failed', description: error instanceof Error ? error.message : 'Error' });
    }
  }

  return (
    <div className="mx-auto max-w-xl space-y-5">
      <PageHeader title="Report Field Issue" description="Notify dispatch immediately about breakdowns, delays, or failed deliveries." />
      <Card>
        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <Field label="Issue Type">
            <Select value={type} onChange={(e) => setType(e.target.value)}>
              <option value="BREAKDOWN">Breakdown</option>
              <option value="DELAY">Delay</option>
              <option value="ACCIDENT">Accident</option>
              <option value="RECEIVER_UNAVAILABLE">Receiver Unavailable</option>
              <option value="ADDRESS_ISSUE">Address Issue</option>
              <option value="DAMAGED_PACKAGE">Damaged Package</option>
            </Select>
          </Field>
          <Field label="Shipment ID (optional)"><Input value={shipmentId} onChange={(e) => setShipmentId(e.target.value)} className="font-mono" /></Field>
          <Field label="Description"><Textarea required value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe what happened..." /></Field>
          <Button type="submit" size="lg" variant="danger" className="w-full">Submit Issue Alert</Button>
        </form>
      </Card>
    </div>
  );
}
