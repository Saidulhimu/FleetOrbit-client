'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Button, Card, Field, Input, Select } from '@/components/ui/primitives';
import { PageHeader } from '@/components/ui/telemetry';
import { useToast } from '@/components/ui/toast';
import { apiRequest } from '@/lib/api-client';
import type { ShipmentRecord } from '@/types/domain';

export default function DriverDeliveryProofPage() {
  const { pushToast } = useToast();
  const [shipmentId, setShipmentId] = useState('');
  const [otp, setOtp] = useState('');
  const [receiverName, setReceiverName] = useState('');
  const [evidenceKey, setEvidenceKey] = useState('');
  const [devOtp, setDevOtp] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const shipmentsQuery = useQuery({
    queryKey: ['driver-pod-shipments'],
    queryFn: () => apiRequest<ShipmentRecord[]>('/shipments?limit=50'),
  });

  const deliverableShipments = (shipmentsQuery.data?.data ?? []).filter(
    (s) =>
      s.status === 'OUT_FOR_DELIVERY' ||
      s.status === 'IN_TRANSIT' ||
      s.status === 'PICKED_UP',
  );

  async function issueOtp() {
    if (!shipmentId.trim()) return;
    setBusy(true);
    try {
      const res = await apiRequest<{ devOtp?: string }>(`/shipments/${shipmentId}/pod/issue-otp`, {
        method: 'POST',
      });
      setDevOtp(res.data.devOtp ?? null);
      pushToast({ variant: 'success', title: '6-digit OTP issued' });
    } catch (error) {
      pushToast({
        variant: 'error',
        title: 'Failed to issue OTP',
        description: error instanceof Error ? error.message : 'Error',
      });
    } finally {
      setBusy(false);
    }
  }

  async function verifyPod(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      await apiRequest(`/shipments/${shipmentId}/pod/verify`, {
        method: 'POST',
        body: { otp, receiverName, photoObjectKey: evidenceKey.trim() },
      });
      pushToast({ variant: 'success', title: 'e-POD verified — Shipment DELIVERED!' });
      setOtp('');
      setReceiverName('');
      setEvidenceKey('');
      setDevOtp(null);
      await shipmentsQuery.refetch();
    } catch (error) {
      pushToast({
        variant: 'error',
        title: 'Verification rejected',
        description: error instanceof Error ? error.message : 'Error',
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl space-y-5">
      <PageHeader
        title="Proof of Delivery (e-POD)"
        description="Requires verified 6-digit OTP plus photo or signature reference (BR-10, BR-11)."
      />
      <Card className="space-y-4">
        {deliverableShipments.length > 0 && (
          <Field label="Select Assigned Shipment">
            <Select
              value={shipmentId}
              onChange={(e) => setShipmentId(e.target.value)}
            >
              <option value="">Choose an active shipment...</option>
              {deliverableShipments.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.trackingCode} — {s.dropoffCity} ({s.receiverName})
                </option>
              ))}
            </Select>
          </Field>
        )}
        <Field label="Shipment ID" hint="Auto-filled when selected above">
          <Input
            value={shipmentId}
            onChange={(e) => setShipmentId(e.target.value)}
            className="font-mono"
            required
          />
        </Field>
        <Button
          variant="outline"
          className="w-full"
          disabled={busy || !shipmentId.trim()}
          onClick={() => void issueOtp()}
        >
          Issue / Resend 6-Digit OTP
        </Button>
        {devOtp && (
          <p className="rounded bg-amber-50 p-2 font-mono text-xs text-status-warning">
            Dev OTP: {devOtp}
          </p>
        )}
        <form onSubmit={(e) => void verifyPod(e)} className="space-y-4 border-t border-border-subtle pt-4">
          <Field label="Receiver Name">
            <Input
              required
              value={receiverName}
              onChange={(e) => setReceiverName(e.target.value)}
              placeholder="Full name of recipient"
            />
          </Field>
          <Field label="6-Digit OTP">
            <Input
              required
              maxLength={6}
              inputMode="numeric"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
              className="font-mono tracking-widest"
              placeholder="000000"
            />
          </Field>
          <Field label="Private Photo / Signature Object Key" hint="e.g. pod-private/shipment-id-photo.jpg">
            <Input
              required
              value={evidenceKey}
              onChange={(e) => setEvidenceKey(e.target.value)}
              className="font-mono text-xs"
              placeholder="pod-private/..."
            />
          </Field>
          <Button type="submit" size="lg" className="w-full" disabled={busy || !shipmentId.trim()}>
            {busy ? 'Verifying...' : 'Verify & Mark Delivered'}
          </Button>
        </form>
      </Card>
    </div>
  );
}
