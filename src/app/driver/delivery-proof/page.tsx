'use client';

import { useState } from 'react';
import { Button, Card, Field, Input } from '@/components/ui/primitives';
import { PageHeader } from '@/components/ui/telemetry';
import { useToast } from '@/components/ui/toast';
import { apiRequest } from '@/lib/api-client';

export default function DriverDeliveryProofPage() {
  const { pushToast } = useToast();
  const [shipmentId, setShipmentId] = useState('');
  const [otp, setOtp] = useState('');
  const [receiverName, setReceiverName] = useState('');
  const [evidenceKey, setEvidenceKey] = useState('pod-private/demo-photo.jpg');
  const [devOtp, setDevOtp] = useState<string | null>(null);

  async function issueOtp() {
    if (!shipmentId.trim()) return;
    try {
      const res = await apiRequest<{ devOtp?: string }>(`/shipments/${shipmentId}/pod/issue-otp`, { method: 'POST' });
      setDevOtp(res.data.devOtp ?? null);
      pushToast({ variant: 'success', title: '6-digit OTP issued' });
    } catch (error) {
      pushToast({ variant: 'error', title: 'Failed to issue OTP', description: error instanceof Error ? error.message : 'Error' });
    }
  }

  async function verifyPod(e: React.FormEvent) {
    e.preventDefault();
    try {
      await apiRequest(`/shipments/${shipmentId}/pod/verify`, {
        method: 'POST',
        body: { otp, receiverName, photoObjectKey: evidenceKey },
      });
      pushToast({ variant: 'success', title: 'e-POD verified — Shipment DELIVERED!' });
    } catch (error) {
      pushToast({ variant: 'error', title: 'Verification rejected', description: error instanceof Error ? error.message : 'Error' });
    }
  }

  return (
    <div className="mx-auto max-w-xl space-y-5">
      <PageHeader title="Proof of Delivery (e-POD)" description="Requires verified 6-digit OTP plus photo or signature reference (BR-10, BR-11)." />
      <Card className="space-y-4">
        <Field label="Shipment ID">
          <Input value={shipmentId} onChange={(e) => setShipmentId(e.target.value)} className="font-mono" required />
        </Field>
        <Button variant="outline" className="w-full" onClick={() => void issueOtp()}>Issue / Resend 6-Digit OTP</Button>
        {devOtp && <p className="rounded bg-amber-50 p-2 font-mono text-xs text-status-warning">Dev OTP: {devOtp}</p>}
        <form onSubmit={(e) => void verifyPod(e)} className="space-y-4 border-t border-border-subtle pt-4">
          <Field label="Receiver Name"><Input required value={receiverName} onChange={(e) => setReceiverName(e.target.value)} /></Field>
          <Field label="6-Digit OTP"><Input required maxLength={6} value={otp} onChange={(e) => setOtp(e.target.value)} className="font-mono tracking-widest" /></Field>
          <Field label="Private Photo / Signature Object Key"><Input required value={evidenceKey} onChange={(e) => setEvidenceKey(e.target.value)} className="font-mono text-xs" /></Field>
          <Button type="submit" size="lg" className="w-full">Verify &amp; Mark Delivered</Button>
        </form>
      </Card>
    </div>
  );
}
