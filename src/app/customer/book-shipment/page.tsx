'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button, Card, Field, Input, Select, Textarea } from '@/components/ui/primitives';
import { PageHeader } from '@/components/ui/telemetry';
import { useToast } from '@/components/ui/toast';
import { apiRequest } from '@/lib/api-client';
import { formatBdtFromPaisa, formatWeightFromGrams } from '@/lib/format';
import type { ShipmentRecord } from '@/types/domain';

interface QuoteResponse {
  estimatedDistanceM: number;
  billableWeightG: number;
  totalPaisa: string;
  currency: string;
  expiresAt: string;
}

const BD_CITY_PRESETS = [
  { city: 'Dhaka', address: 'Tejgaon Industrial Area, Dhaka', lat: '23.7644', lng: '90.3917' },
  { city: 'Chattogram', address: 'Agrabad Commercial Area, Chattogram', lat: '22.3264', lng: '91.8123' },
  { city: 'Sylhet', address: 'Zindabazar Commercial Hub, Sylhet', lat: '24.8949', lng: '91.8687' },
  { city: 'Rajshahi', address: 'Shaheb Bazar Hub, Rajshahi', lat: '24.3636', lng: '88.6241' },
  { city: 'Khulna', address: 'Sonadanga Commercial Area, Khulna', lat: '22.8456', lng: '89.5403' },
  { city: 'Rangpur', address: 'Jahaj Company Moor, Rangpur', lat: '25.7439', lng: '89.2752' },
  { city: 'Barishal', address: 'Sadar Road Hub, Barishal', lat: '22.7010', lng: '90.3535' },
  { city: 'Mymensingh', address: 'Ganginarpar Hub, Mymensingh', lat: '24.7471', lng: '90.4203' },
] as const;

export default function BookShipmentPage() {
  const router = useRouter();
  const { pushToast } = useToast();
  const [serviceType, setServiceType] = useState<'STANDARD' | 'EXPRESS'>('STANDARD');
  const [paymentMethod, setPaymentMethod] = useState<'COD' | 'ONLINE'>('COD');
  const [pickupAddress, setPickupAddress] = useState('Tejgaon Industrial Area, Dhaka');
  const [pickupCity, setPickupCity] = useState('Dhaka');
  const [pickupLat, setPickupLat] = useState('23.7644');
  const [pickupLng, setPickupLng] = useState('90.3917');
  const [dropoffAddress, setDropoffAddress] = useState('Agrabad Commercial Area, Chattogram');
  const [dropoffCity, setDropoffCity] = useState('Chattogram');
  const [dropoffLat, setDropoffLat] = useState('22.3264');
  const [dropoffLng, setDropoffLng] = useState('91.8123');
  const [receiverName, setReceiverName] = useState('');
  const [receiverPhone, setReceiverPhone] = useState('');
  const [description, setDescription] = useState('');
  const [weightKg, setWeightKg] = useState('10');
  const [volumeL, setVolumeL] = useState('40');
  const [packageCount, setPackageCount] = useState('1');
  const [quote, setQuote] = useState<QuoteResponse | null>(null);
  const [busy, setBusy] = useState(false);

  const payloadBase = {
    serviceType,
    pickup: { lat: Number(pickupLat), lng: Number(pickupLng) },
    dropoff: { lat: Number(dropoffLat), lng: Number(dropoffLng) },
    weightG: Math.max(1, Math.round(Number(weightKg) * 1000)),
    volumeMl: Math.max(1, Math.round(Number(volumeL) * 1000)),
  };

  async function fetchServerQuote() {
    setBusy(true);
    try {
      const res = await apiRequest<QuoteResponse>('/shipments/quote', {
        method: 'POST',
        body: payloadBase,
      });
      setQuote(res.data);
      pushToast({ variant: 'info', title: 'Server quote calculated (BDT)' });
    } catch (error) {
      pushToast({ variant: 'error', title: 'Quote failed', description: error instanceof Error ? error.message : 'Error' });
    } finally {
      setBusy(false);
    }
  }

  async function submitBooking(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await apiRequest<ShipmentRecord>('/shipments', {
        method: 'POST',
        body: {
          ...payloadBase,
          pickupAddress,
          pickupCity,
          dropoffAddress,
          dropoffCity,
          receiverName,
          receiverPhone,
          description,
          packageCount: Math.max(1, Math.round(Number(packageCount))),
          paymentMethod,
        },
      });
      pushToast({
        variant: 'success',
        title: `Booking created: ${res.data.trackingCode}`,
        description: paymentMethod === 'COD' ? 'Confirmed with COD_DUE status.' : 'Awaiting online payment verification.',
      });
      router.push(`/customer/shipments/${res.data.id}`);
    } catch (error) {
      pushToast({ variant: 'error', title: 'Booking failed', description: error instanceof Error ? error.message : 'Error' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader
        title="Book a Shipment"
        description="Final quotes are computed authoritatively on the server in BDT paisa (BR-12)."
      />

      <form onSubmit={(e) => void submitBooking(e)} className="space-y-6">
        <Card className="grid gap-4 sm:grid-cols-2">
          <h2 className="sm:col-span-2 font-display text-base font-semibold text-orbit-navy">1. Pickup &amp; Drop-off</h2>
          <Field label="Pickup City Preset" hint="Quickly fills coordinates">
            <Select
              value={pickupCity}
              onChange={(e) => {
                const found = BD_CITY_PRESETS.find((c) => c.city === e.target.value);
                if (found) {
                  setPickupCity(found.city);
                  setPickupAddress(found.address);
                  setPickupLat(found.lat);
                  setPickupLng(found.lng);
                }
              }}
            >
              {BD_CITY_PRESETS.map((c) => (
                <option key={c.city} value={c.city}>{c.city}</option>
              ))}
            </Select>
          </Field>
          <Field label="Drop-off City Preset" hint="Quickly fills coordinates">
            <Select
              value={dropoffCity}
              onChange={(e) => {
                const found = BD_CITY_PRESETS.find((c) => c.city === e.target.value);
                if (found) {
                  setDropoffCity(found.city);
                  setDropoffAddress(found.address);
                  setDropoffLat(found.lat);
                  setDropoffLng(found.lng);
                }
              }}
            >
              {BD_CITY_PRESETS.map((c) => (
                <option key={c.city} value={c.city}>{c.city}</option>
              ))}
            </Select>
          </Field>
          <Field label="Pickup Address"><Input required value={pickupAddress} onChange={(e) => setPickupAddress(e.target.value)} /></Field>
          <Field label="Pickup City"><Input required value={pickupCity} onChange={(e) => setPickupCity(e.target.value)} /></Field>
          <Field label="Pickup Lat"><Input type="number" step="any" required value={pickupLat} onChange={(e) => setPickupLat(e.target.value)} className="font-mono" /></Field>
          <Field label="Pickup Lng"><Input type="number" step="any" required value={pickupLng} onChange={(e) => setPickupLng(e.target.value)} className="font-mono" /></Field>
          <Field label="Drop-off Address"><Input required value={dropoffAddress} onChange={(e) => setDropoffAddress(e.target.value)} /></Field>
          <Field label="Drop-off City"><Input required value={dropoffCity} onChange={(e) => setDropoffCity(e.target.value)} /></Field>
          <Field label="Drop-off Lat"><Input type="number" step="any" required value={dropoffLat} onChange={(e) => setDropoffLat(e.target.value)} className="font-mono" /></Field>
          <Field label="Drop-off Lng"><Input type="number" step="any" required value={dropoffLng} onChange={(e) => setDropoffLng(e.target.value)} className="font-mono" /></Field>
        </Card>

        <Card className="grid gap-4 sm:grid-cols-3">
          <h2 className="sm:col-span-3 font-display text-base font-semibold text-orbit-navy">2. Package &amp; Receiver</h2>
          <Field label="Weight (kg)"><Input type="number" step="0.1" min={0.1} required value={weightKg} onChange={(e) => setWeightKg(e.target.value)} className="font-mono" /></Field>
          <Field label="Volume (L)"><Input type="number" step="0.1" min={0.1} required value={volumeL} onChange={(e) => setVolumeL(e.target.value)} className="font-mono" /></Field>
          <Field label="Package Count"><Input type="number" min={1} required value={packageCount} onChange={(e) => setPackageCount(e.target.value)} className="font-mono" /></Field>
          <Field label="Receiver Name"><Input required value={receiverName} onChange={(e) => setReceiverName(e.target.value)} /></Field>
          <Field label="Receiver Phone"><Input required value={receiverPhone} onChange={(e) => setReceiverPhone(e.target.value)} placeholder="+8801..." /></Field>
          <Field label="Service Tier">
            <Select value={serviceType} onChange={(e) => setServiceType(e.target.value as 'STANDARD' | 'EXPRESS')}>
              <option value="STANDARD">STANDARD</option>
              <option value="EXPRESS">EXPRESS</option>
            </Select>
          </Field>
          <div className="sm:col-span-3">
            <Field label="Package Description"><Textarea required value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Contents, handling notes..." /></Field>
          </div>
        </Card>

        <Card className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-display text-base font-semibold text-orbit-navy">3. Quote &amp; Payment Method</h2>
            <Button variant="outline" onClick={() => void fetchServerQuote()} disabled={busy}>
              Calculate Server Quote
            </Button>
          </div>

          {quote && (
            <div className="rounded-md border border-teal-200 bg-teal-50 p-4 text-sm">
              <p className="font-mono text-2xl font-bold text-orbit-navy">
                {formatBdtFromPaisa(quote.totalPaisa)}
              </p>
              <p className="mt-1 font-mono text-xs text-muted">
                Est. distance: {(quote.estimatedDistanceM / 1000).toFixed(1)} km · Billable weight:{' '}
                {formatWeightFromGrams(quote.billableWeightG)}
              </p>
            </div>
          )}

          <Field label="Payment Method">
            <Select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value as 'COD' | 'ONLINE')}>
              <option value="COD">Cash on Delivery (COD_DUE until collected)</option>
              <option value="ONLINE">Online Payment (SSLCommerz Sandbox)</option>
            </Select>
          </Field>

          <Button type="submit" size="lg" className="w-full" disabled={busy}>
            {busy ? 'Submitting...' : 'Confirm Booking'}
          </Button>
        </Card>
      </form>
    </div>
  );
}
