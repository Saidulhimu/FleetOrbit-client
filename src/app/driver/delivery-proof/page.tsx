'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Mail,
  MapPin,
  Package,
  Phone,
  User,
} from 'lucide-react';
import { Button, Card, Field, Input, Select } from '@/components/ui/primitives';
import { StatusBadge } from '@/components/ui/status-badge';
import { PageHeader } from '@/components/ui/telemetry';
import { useToast } from '@/components/ui/toast';
import { apiRequest } from '@/lib/api-client';
import { getErrorMessage } from '@/lib/errors';
import { formatBdtFromPaisa } from '@/lib/format';
import type { ShipmentRecord } from '@/types/domain';

function DeliveryProofContent() {
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const { pushToast } = useToast();
  const [shipmentId, setShipmentId] = useState('');
  const [otp, setOtp] = useState('');
  const [receiverName, setReceiverName] = useState('');
  const [evidenceKey, setEvidenceKey] = useState('');
  const [issuedOtp, setIssuedOtp] = useState<string | null>(null);
  const [otpSent, setOtpSent] = useState(false);
  const [copiedOtp, setCopiedOtp] = useState(false);
  const [deliveredDone, setDeliveredDone] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const preselected = searchParams.get('shipmentId');
    if (preselected) setShipmentId(preselected);
  }, [searchParams]);

  const shipmentsQuery = useQuery({
    queryKey: ['driver-pod-shipments'],
    queryFn: () => apiRequest<ShipmentRecord[]>('/shipments?limit=50'),
  });

  const detailQuery = useQuery({
    queryKey: ['shipment', shipmentId],
    queryFn: () => apiRequest<ShipmentRecord>(`/shipments/${shipmentId}`),
    enabled: Boolean(shipmentId.trim()),
  });

  const deliverableShipments = (shipmentsQuery.data?.data ?? []).filter(
    (s) =>
      s.status === 'OUT_FOR_DELIVERY' ||
      s.status === 'IN_TRANSIT' ||
      s.status === 'PICKED_UP' ||
      s.status === 'ASSIGNED',
  );

  const selectedShipment =
    detailQuery.data?.data ?? deliverableShipments.find((s) => s.id === shipmentId) ?? null;

  async function refreshAll() {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['driver-pod-shipments'] }),
      queryClient.invalidateQueries({ queryKey: ['shipment', shipmentId] }),
      queryClient.invalidateQueries({ queryKey: ['driver-trips'] }),
      queryClient.invalidateQueries({ queryKey: ['trip'] }),
    ]);
  }

  async function advanceShipment() {
    if (!selectedShipment) return;
    setBusy(true);
    try {
      const nextStatus =
        selectedShipment.status === 'ASSIGNED'
          ? 'PICKED_UP'
          : selectedShipment.status === 'PICKED_UP'
            ? 'IN_TRANSIT'
            : 'OUT_FOR_DELIVERY';
      await apiRequest(`/shipments/${selectedShipment.id}/status`, {
        method: 'POST',
        body: { toStatus: nextStatus, reason: `Driver moved shipment to ${nextStatus}` },
      });
      await refreshAll();
      pushToast({
        variant: 'success',
        title: `Status updated to ${nextStatus.replaceAll('_', ' ')}`,
      });
    } catch (error) {
      pushToast({
        variant: 'error',
        title: 'Status update failed',
        description: getErrorMessage(error),
      });
    } finally {
      setBusy(false);
    }
  }

  async function confirmIssueOtp() {
    if (!shipmentId.trim()) return;
    setBusy(true);
    try {
      const res = await apiRequest<{ devOtp?: string }>(`/shipments/${shipmentId}/pod/issue-otp`, {
        method: 'POST',
      });
      setOtpSent(true);
      setIssuedOtp(res.data.devOtp ?? null);
      setCopiedOtp(false);
      pushToast({ variant: 'success', title: '6-digit delivery OTP ready' });
    } catch (error) {
      pushToast({
        variant: 'error',
        title: 'Failed to issue OTP',
        description: getErrorMessage(error),
      });
    } finally {
      setBusy(false);
    }
  }

  async function copyOtp(code: string) {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedOtp(true);
      window.setTimeout(() => setCopiedOtp(false), 1800);
    } catch {
      // Ignore clipboard failures on restricted contexts
    }
  }

  async function verifyPod(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const body: { otp: string; receiverName: string; photoObjectKey?: string } = {
        otp,
        receiverName,
      };
      if (evidenceKey.trim()) {
        body.photoObjectKey = evidenceKey.trim();
      }
      await apiRequest(`/shipments/${shipmentId}/pod/verify`, {
        method: 'POST',
        body,
      });
      pushToast({ variant: 'success', title: 'Delivery verified — Shipment DELIVERED' });
      setDeliveredDone(true);
      setOtp('');
      setReceiverName('');
      setEvidenceKey('');
      setIssuedOtp(null);
      setOtpSent(false);
      await refreshAll();
    } catch (error) {
      pushToast({
        variant: 'error',
        title: 'Verification rejected',
        description: getErrorMessage(error),
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Delivery Confirmation (e-POD)"
        description="Confirm the 6-digit OTP and receiver name to complete this delivery."
      />

      {deliveredDone && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-950">
          <p className="inline-flex items-center gap-2 font-medium">
            <CheckCircle2 className="h-4 w-4 text-emerald-text" />
            Delivery completed! Return to Active Trip to finish the trip and free the vehicle.
          </p>
          <Link
            href="/driver/active-trip"
            className="inline-flex items-center gap-1 rounded-md bg-emerald-text px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Active Trip
          </Link>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left: OTP & Delivery Form */}
        <Card className="space-y-4 lg:col-span-7">
          {deliverableShipments.length > 0 && (
            <Field label="Select Shipment">
              <Select
                value={shipmentId}
                onChange={(e) => {
                  setShipmentId(e.target.value);
                  setDeliveredDone(false);
                  setIssuedOtp(null);
                  setOtpSent(false);
                }}
              >
                <option value="">Choose an active shipment...</option>
                {deliverableShipments.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.trackingCode} ({s.status.replaceAll('_', ' ')}) — {s.dropoffCity}
                  </option>
                ))}
              </Select>
            </Field>
          )}

          <Field label="Shipment ID" hint="Auto-filled when selected above">
            <Input
              value={shipmentId}
              onChange={(e) => setShipmentId(e.target.value)}
              className="font-mono text-xs"
              required
            />
          </Field>

          {selectedShipment &&
            selectedShipment.status !== 'OUT_FOR_DELIVERY' &&
            selectedShipment.status !== 'DELIVERED' && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">
                <span>
                  Current status: <strong>{selectedShipment.status.replaceAll('_', ' ')}</strong>.
                  Update to <strong>Out for Delivery</strong> first.
                </span>
                <Button size="sm" disabled={busy} onClick={() => void advanceShipment()}>
                  {selectedShipment.status === 'ASSIGNED'
                    ? 'Mark Picked Up'
                    : selectedShipment.status === 'PICKED_UP'
                      ? 'Mark In Transit'
                      : 'Mark Out for Delivery'}
                </Button>
              </div>
            )}

          <div className="space-y-2.5">
            <Button
              variant="outline"
              className="w-full"
              disabled={
                busy || !shipmentId.trim() || selectedShipment?.status === 'ASSIGNED'
              }
              onClick={() => void confirmIssueOtp()}
            >
              {otpSent ? 'Resend OTP' : 'Confirm OTP'}
            </Button>

            {issuedOtp && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-wide text-muted">
                    One-Time Verification Code
                  </p>
                  <p className="mt-0.5 font-mono text-xl font-bold tracking-[0.28em] text-orbit-navy">
                    {issuedOtp}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setOtp(issuedOtp)}
                  >
                    Fill OTP
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => void copyOtp(issuedOtp)}
                  >
                    {copiedOtp ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    {copiedOtp ? 'Copied' : 'Copy'}
                  </Button>
                </div>
              </div>
            )}

            {otpSent && !issuedOtp && (
              <p className="rounded-md border border-blue-200 bg-blue-50 px-3 py-2 text-xs text-blue-950">
                A 6-digit OTP has been generated for the recipient. Ask the recipient for the code
                to complete handover.
              </p>
            )}
          </div>

          <form
            onSubmit={(e) => void verifyPod(e)}
            className="space-y-4 border-t border-border-subtle pt-4"
          >
            <div>
              <div className="mb-1 flex items-center justify-between">
                <label htmlFor="pod-receiver" className="text-xs font-medium text-ink">
                  Receiver Name
                </label>
                {selectedShipment?.receiverName && !receiverName && (
                  <button
                    type="button"
                    onClick={() => setReceiverName(selectedShipment.receiverName)}
                    className="text-[11px] font-medium text-electric-blue hover:underline"
                  >
                    Use &ldquo;{selectedShipment.receiverName}&rdquo;
                  </button>
                )}
              </div>
              <Input
                id="pod-receiver"
                required
                value={receiverName}
                onChange={(e) => setReceiverName(e.target.value)}
                placeholder={selectedShipment?.receiverName || 'Full name of recipient'}
              />
            </div>

            <Field label="6-Digit OTP" htmlFor="pod-otp">
              <Input
                id="pod-otp"
                required
                maxLength={6}
                inputMode="numeric"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                className="font-mono text-base tracking-[0.25em]"
                placeholder="000000"
              />
            </Field>

            <Field
              label="Photo / Signature Proof (optional)"
              htmlFor="pod-evidence"
              hint="Optional for now — e.g. pod-private/shipment-photo.jpg"
            >
              <Input
                id="pod-evidence"
                value={evidenceKey}
                onChange={(e) => setEvidenceKey(e.target.value)}
                className="font-mono text-xs"
                placeholder="Optional photo or signature reference"
              />
            </Field>

            <Button
              type="submit"
              size="lg"
              variant="secondary"
              className="w-full"
              disabled={
                busy ||
                !shipmentId.trim() ||
                (selectedShipment ? selectedShipment.status !== 'OUT_FOR_DELIVERY' : false)
              }
            >
              {busy ? 'Verifying...' : 'Verify & Mark Delivered'}
            </Button>
          </form>
        </Card>

        {/* Right: Order & Recipient Details */}
        <div className="lg:col-span-5">
          <Card className="sticky top-6 space-y-4">
            <div className="flex items-center justify-between border-b border-border-subtle pb-3">
              <div className="flex items-center gap-2">
                <Package className="h-4 w-4 text-slate-500" />
                <h2 className="font-display text-sm font-semibold text-orbit-navy">
                  Order &amp; Recipient Details
                </h2>
              </div>
              {selectedShipment && <StatusBadge status={selectedShipment.status} />}
            </div>

            {!selectedShipment ? (
              <p className="rounded-lg bg-canvas px-4 py-8 text-center text-xs text-muted">
                Select a shipment on the left to inspect recipient, customer, address, and payment
                details.
              </p>
            ) : (
              <div className="space-y-4 text-xs">
                <div className="rounded-md bg-canvas p-3">
                  <p className="text-[11px] text-muted">Tracking Code</p>
                  <p className="mt-0.5 font-mono text-sm font-semibold text-orbit-navy">
                    {selectedShipment.trackingCode}
                  </p>
                  <p className="mt-1 text-slate-600">{selectedShipment.description}</p>
                  <p className="mt-1 font-mono text-[11px] text-muted">
                    {selectedShipment.serviceType} · {selectedShipment.packageCount} pkg ·{' '}
                    {(selectedShipment.weightG / 1000).toFixed(1)} kg
                  </p>
                </div>

                {/* Recipient */}
                <div className="space-y-1.5 border-t border-border-subtle pt-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                    Deliver To (Recipient)
                  </p>
                  <p className="inline-flex items-center gap-1.5 font-medium text-orbit-navy">
                    <User className="h-3.5 w-3.5 text-slate-400" />
                    {selectedShipment.receiverName}
                  </p>
                  <p>
                    <a
                      href={`tel:${selectedShipment.receiverPhone}`}
                      className="inline-flex items-center gap-1.5 font-mono text-electric-blue hover:underline"
                    >
                      <Phone className="h-3.5 w-3.5 text-slate-400" />
                      {selectedShipment.receiverPhone}
                    </a>
                  </p>
                  <p className="flex items-start gap-1.5 text-slate-600">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <span>
                      {selectedShipment.dropoffAddress}, {selectedShipment.dropoffCity}
                    </span>
                  </p>
                </div>

                {/* Ordered By (Customer) */}
                {selectedShipment.customer && (
                  <div className="space-y-1.5 border-t border-border-subtle pt-3">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                      Ordered By (Customer)
                    </p>
                    <p className="font-medium text-orbit-navy">{selectedShipment.customer.name}</p>
                    <p className="inline-flex items-center gap-1.5 text-slate-600">
                      <Mail className="h-3.5 w-3.5 text-slate-400" />
                      {selectedShipment.customer.email}
                    </p>
                    {selectedShipment.customer.phone && (
                      <p>
                        <a
                          href={`tel:${selectedShipment.customer.phone}`}
                          className="inline-flex items-center gap-1.5 font-mono text-electric-blue hover:underline"
                        >
                          <Phone className="h-3.5 w-3.5 text-slate-400" />
                          {selectedShipment.customer.phone}
                        </a>
                      </p>
                    )}
                  </div>
                )}

                {/* Pickup & Payment */}
                <div className="space-y-2 border-t border-border-subtle pt-3">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                      Pickup Origin
                    </p>
                    <p className="mt-0.5 text-slate-600">
                      {selectedShipment.pickupAddress}, {selectedShipment.pickupCity}
                    </p>
                  </div>
                  <div className="flex items-center justify-between rounded-md border border-border-subtle bg-canvas px-3 py-2">
                    <div>
                      <p className="text-[10px] uppercase text-muted">Payment</p>
                      <p className="font-medium text-orbit-navy">
                        {selectedShipment.paymentMethod} ·{' '}
                        {selectedShipment.paymentStatus.replaceAll('_', ' ')}
                      </p>
                    </div>
                    <p className="font-mono text-sm font-bold text-orbit-navy">
                      {formatBdtFromPaisa(selectedShipment.pricePaisa)}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function DriverDeliveryProofPage() {
  return (
    <Suspense
      fallback={
        <div className="py-8 text-center text-sm text-muted">Loading delivery confirmation...</div>
      }
    >
      <DeliveryProofContent />
    </Suspense>
  );
}
