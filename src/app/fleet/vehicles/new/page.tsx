'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button, Card, Field, Input, Select } from '@/components/ui/primitives';
import { PageHeader } from '@/components/ui/telemetry';
import { useToast } from '@/components/ui/toast';
import { apiRequest } from '@/lib/api-client';

export default function NewVehiclePage() {
  const router = useRouter();
  const { pushToast } = useToast();
  const [regNo, setRegNo] = useState('');
  const [name, setName] = useState('');
  const [type, setType] = useState('TRUCK_SMALL');
  const [make, setMake] = useState('');
  const [model, setModel] = useState('');
  const [requiredLicence, setRequiredLicence] = useState('MEDIUM');
  const [maxWeightKg, setMaxWeightKg] = useState('1000');
  const [maxVolumeL, setMaxVolumeL] = useState('4000');
  const [odometerKm, setOdometerKm] = useState('0');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiRequest('/vehicles', {
        method: 'POST',
        body: {
          regNo,
          name,
          type,
          make,
          model,
          requiredLicence,
          maxWeightG: Math.round(Number(maxWeightKg) * 1000),
          maxVolumeMl: Math.round(Number(maxVolumeL) * 1000),
          odometerKm: Math.round(Number(odometerKm)),
        },
      });
      pushToast({ variant: 'success', title: 'Vehicle registered' });
      router.push('/fleet/vehicles');
    } catch (error) {
      pushToast({ variant: 'error', title: 'Failed to create vehicle', description: error instanceof Error ? error.message : 'Error' });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-5">
      <PageHeader title="Register Vehicle" description="Payload and volume are stored as exact integer grams and millilitres." actions={<Link href="/fleet/vehicles" className="rounded-md border border-border-subtle bg-surface px-3 py-2 text-xs">Cancel</Link>} />
      <Card>
        <form onSubmit={(e) => void handleSubmit(e)} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="Registration No"><Input required value={regNo} onChange={(e) => setRegNo(e.target.value)} placeholder="DHAKA-METRO-TA-11-9999" className="font-mono uppercase" /></Field>
          <Field label="Fleet Name"><Input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Orbit Hauler 1000" /></Field>
          <Field label="Vehicle Type">
            <Select value={type} onChange={(e) => setType(e.target.value)}>
              <option value="VAN">VAN</option>
              <option value="PICKUP">PICKUP</option>
              <option value="TRUCK_SMALL">TRUCK_SMALL</option>
              <option value="TRUCK_MEDIUM">TRUCK_MEDIUM</option>
              <option value="TRUCK_HEAVY">TRUCK_HEAVY</option>
            </Select>
          </Field>
          <Field label="Make"><Input required value={make} onChange={(e) => setMake(e.target.value)} placeholder="Isuzu" /></Field>
          <Field label="Model"><Input required value={model} onChange={(e) => setModel(e.target.value)} placeholder="NPR 71" /></Field>
          <Field label="Required Licence">
            <Select value={requiredLicence} onChange={(e) => setRequiredLicence(e.target.value)}>
              <option value="LIGHT">LIGHT</option>
              <option value="MEDIUM">MEDIUM</option>
              <option value="HEAVY">HEAVY</option>
            </Select>
          </Field>
          <Field label="Max Payload (kg)"><Input type="number" min={1} required value={maxWeightKg} onChange={(e) => setMaxWeightKg(e.target.value)} className="font-mono" /></Field>
          <Field label="Max Cargo Volume (L)"><Input type="number" min={1} required value={maxVolumeL} onChange={(e) => setMaxVolumeL(e.target.value)} className="font-mono" /></Field>
          <Field label="Current Odometer (km)"><Input type="number" min={0} required value={odometerKm} onChange={(e) => setOdometerKm(e.target.value)} className="font-mono" /></Field>
          <div className="sm:col-span-2 lg:col-span-3">
            <Button type="submit" disabled={submitting}>{submitting ? 'Saving...' : 'Save Vehicle'}</Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
