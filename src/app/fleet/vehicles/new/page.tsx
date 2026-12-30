'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ArrowLeft, Truck } from 'lucide-react';
import { Button, Card, Field, Input, Select } from '@/components/ui/primitives';
import { PageHeader } from '@/components/ui/telemetry';
import { useToast } from '@/components/ui/toast';
import { apiRequest } from '@/lib/api-client';
import { getErrorMessage } from '@/lib/errors';

interface VehiclePreset {
  id: string;
  label: string;
  fleetName: string;
  type: 'VAN' | 'PICKUP' | 'TRUCK_SMALL' | 'TRUCK_MEDIUM' | 'TRUCK_HEAVY';
  make: string;
  model: string;
  requiredLicence: 'LIGHT' | 'MEDIUM' | 'HEAVY';
  maxWeightKg: string;
  maxVolumeL: string;
}

const VEHICLE_PRESETS: VehiclePreset[] = [
  {
    id: 'van',
    label: 'City Delivery Van',
    fleetName: 'Orbit Van 500',
    type: 'VAN',
    make: 'Toyota',
    model: 'Hiace Cargo',
    requiredLicence: 'LIGHT',
    maxWeightKg: '500',
    maxVolumeL: '2500',
  },
  {
    id: 'pickup',
    label: 'Light Pickup',
    fleetName: 'Orbit Pickup 750',
    type: 'PICKUP',
    make: 'Tata',
    model: 'Ace HT',
    requiredLicence: 'LIGHT',
    maxWeightKg: '750',
    maxVolumeL: '3200',
  },
  {
    id: 'small-truck',
    label: 'Small Box Truck',
    fleetName: 'Orbit Hauler 1000',
    type: 'TRUCK_SMALL',
    make: 'Isuzu',
    model: 'NPR 71',
    requiredLicence: 'MEDIUM',
    maxWeightKg: '1000',
    maxVolumeL: '4000',
  },
  {
    id: 'medium-truck',
    label: 'Medium Cargo Truck',
    fleetName: 'Orbit Heavy 2500',
    type: 'TRUCK_MEDIUM',
    make: 'Ashok Leyland',
    model: 'Partner 6-Tyre',
    requiredLicence: 'HEAVY',
    maxWeightKg: '2500',
    maxVolumeL: '10000',
  },
  {
    id: 'heavy-truck',
    label: 'Heavy Linehaul',
    fleetName: 'Orbit Linehaul 7000',
    type: 'TRUCK_HEAVY',
    make: 'Hino',
    model: '500 Series',
    requiredLicence: 'HEAVY',
    maxWeightKg: '7000',
    maxVolumeL: '28000',
  },
];

const MAKE_SUGGESTIONS = ['Isuzu', 'Toyota', 'Hino', 'Tata', 'Ashok Leyland', 'Mitsubishi Fuso', 'Suzuki', 'Eicher'];
const MODEL_SUGGESTIONS = ['NPR 71', 'Hiace Cargo', '500 Series', 'Ace HT', 'Partner 6-Tyre', 'Canter FE83', 'Super Carry', 'Pro 2049'];
const FLEET_NAME_SUGGESTIONS = VEHICLE_PRESETS.map((p) => p.fleetName);

export default function NewVehiclePage() {
  const router = useRouter();
  const { pushToast } = useToast();
  const [activePreset, setActivePreset] = useState<string>('small-truck');
  const [regNo, setRegNo] = useState('');
  const [name, setName] = useState('');
  const [type, setType] = useState<VehiclePreset['type']>('TRUCK_SMALL');
  const [make, setMake] = useState('');
  const [model, setModel] = useState('');
  const [requiredLicence, setRequiredLicence] = useState<VehiclePreset['requiredLicence']>('MEDIUM');
  const [maxWeightKg, setMaxWeightKg] = useState('1000');
  const [maxVolumeL, setMaxVolumeL] = useState('4000');
  const [odometerKm, setOdometerKm] = useState('0');
  const [submitting, setSubmitting] = useState(false);

  function applyPreset(preset: VehiclePreset) {
    setActivePreset(preset.id);
    setName(preset.fleetName);
    setType(preset.type);
    setMake(preset.make);
    setModel(preset.model);
    setRequiredLicence(preset.requiredLicence);
    setMaxWeightKg(preset.maxWeightKg);
    setMaxVolumeL(preset.maxVolumeL);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiRequest('/vehicles', {
        method: 'POST',
        body: {
          regNo: regNo.trim().toUpperCase(),
          name: name.trim(),
          type,
          make: make.trim(),
          model: model.trim(),
          requiredLicence,
          maxWeightG: Math.round(Number(maxWeightKg) * 1000),
          maxVolumeMl: Math.round(Number(maxVolumeL) * 1000),
          odometerKm: Math.round(Number(odometerKm)),
        },
      });
      pushToast({ variant: 'success', title: 'Vehicle registered successfully' });
      router.push('/fleet/vehicles');
    } catch (error) {
      pushToast({
        variant: 'error',
        title: 'Failed to create vehicle',
        description: getErrorMessage(error),
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Register Vehicle"
        description="Choose a standard fleet template or enter custom specifications."
        actions={
          <Link
            href="/fleet/vehicles"
            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border-subtle bg-surface px-3 text-xs font-medium text-orbit-navy hover:bg-slate-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Vehicles
          </Link>
        }
      />

      {/* Quick Presets */}
      <Card className="space-y-2.5 p-4">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
          Quick Fleet Templates (click to auto-fill)
        </p>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
          {VEHICLE_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset)}
              className={`rounded-lg border px-3 py-2 text-left transition-colors ${
                activePreset === preset.id
                  ? 'border-orbit-navy bg-slate-100/90'
                  : 'border-border-subtle bg-canvas hover:bg-slate-100/60'
              }`}
            >
              <p className="text-xs font-semibold text-orbit-navy">{preset.label}</p>
              <p className="mt-0.5 text-[10px] text-muted">
                {preset.make} {preset.model}
              </p>
              <p className="mt-0.5 font-mono text-[10px] text-slate-600">
                {preset.maxWeightKg} kg · {preset.requiredLicence}
              </p>
            </button>
          ))}
        </div>
      </Card>

      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-8">
          <form onSubmit={(e) => void handleSubmit(e)} className="grid gap-4 sm:grid-cols-2">
            <Field label="Registration No" hint="Format: DHAKA-METRO-TA-11-9999">
              <Input
                required
                value={regNo}
                onChange={(e) => setRegNo(e.target.value)}
                placeholder="DHAKA-METRO-TA-11-9999"
                className="font-mono uppercase"
              />
            </Field>
            <Field label="Fleet Name" hint="Select a suggestion or type a custom name">
              <Input
                required
                list="fleet-name-options"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Orbit Hauler 1000"
              />
              <datalist id="fleet-name-options">
                {FLEET_NAME_SUGGESTIONS.map((item) => (
                  <option key={item} value={item} />
                ))}
              </datalist>
            </Field>

            <Field label="Vehicle Type">
              <Select
                value={type}
                onChange={(e) => setType(e.target.value as VehiclePreset['type'])}
              >
                <option value="VAN">Van (City Delivery)</option>
                <option value="PICKUP">Pickup Truck</option>
                <option value="TRUCK_SMALL">Small Truck</option>
                <option value="TRUCK_MEDIUM">Medium Truck</option>
                <option value="TRUCK_HEAVY">Heavy Linehaul Truck</option>
              </Select>
            </Field>
            <Field label="Required Driver Licence">
              <Select
                value={requiredLicence}
                onChange={(e) =>
                  setRequiredLicence(e.target.value as VehiclePreset['requiredLicence'])
                }
              >
                <option value="LIGHT">Light (Vans &amp; Pickups)</option>
                <option value="MEDIUM">Medium (Small Box Trucks)</option>
                <option value="HEAVY">Heavy (Medium &amp; Heavy Trucks)</option>
              </Select>
            </Field>

            <Field label="Make / Brand">
              <Input
                required
                list="vehicle-make-options"
                value={make}
                onChange={(e) => setMake(e.target.value)}
                placeholder="Isuzu"
              />
              <datalist id="vehicle-make-options">
                {MAKE_SUGGESTIONS.map((item) => (
                  <option key={item} value={item} />
                ))}
              </datalist>
            </Field>
            <Field label="Model">
              <Input
                required
                list="vehicle-model-options"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                placeholder="NPR 71"
              />
              <datalist id="vehicle-model-options">
                {MODEL_SUGGESTIONS.map((item) => (
                  <option key={item} value={item} />
                ))}
              </datalist>
            </Field>

            <Field label="Max Payload (kg)">
              <Input
                type="number"
                min={1}
                required
                value={maxWeightKg}
                onChange={(e) => setMaxWeightKg(e.target.value)}
                className="font-mono"
              />
            </Field>
            <Field label="Max Cargo Volume (L)">
              <Input
                type="number"
                min={1}
                required
                value={maxVolumeL}
                onChange={(e) => setMaxVolumeL(e.target.value)}
                className="font-mono"
              />
            </Field>
            <Field label="Current Odometer (km)" hint="Starting reading shown on dashboard meter">
              <Input
                type="number"
                min={0}
                required
                value={odometerKm}
                onChange={(e) => setOdometerKm(e.target.value)}
                className="font-mono"
              />
            </Field>

            <div className="flex items-end">
              <Button
                type="submit"
                variant="secondary"
                className="w-full"
                disabled={submitting}
              >
                <Truck className="h-4 w-4" />
                {submitting ? 'Saving Vehicle...' : 'Save Vehicle'}
              </Button>
            </div>
          </form>
        </Card>

        {/* Live Spec Preview */}
        <div className="lg:col-span-4">
          <Card className="sticky top-6 space-y-4">
            <h2 className="border-b border-border-subtle pb-3 font-display text-sm font-semibold text-orbit-navy">
              Specification Preview
            </h2>
            <dl className="divide-y divide-border-subtle text-xs">
              <div className="flex justify-between py-2.5">
                <dt className="text-muted">Fleet Name</dt>
                <dd className="font-medium text-orbit-navy">{name || '—'}</dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-muted">Registration</dt>
                <dd className="font-mono font-medium uppercase text-orbit-navy">
                  {regNo || '—'}
                </dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-muted">Make &amp; Model</dt>
                <dd className="font-medium text-orbit-navy">
                  {make || model ? `${make} ${model}`.trim() : '—'}
                </dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-muted">Vehicle Type</dt>
                <dd className="font-mono text-slate-700">{type.replaceAll('_', ' ')}</dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-muted">Required Licence</dt>
                <dd className="font-mono font-medium text-orbit-navy">{requiredLicence}</dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-muted">Capacity</dt>
                <dd className="font-mono font-medium text-orbit-navy">
                  {Number(maxWeightKg || 0).toLocaleString()} kg ·{' '}
                  {Number(maxVolumeL || 0).toLocaleString()} L
                </dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-muted">Starting Odometer</dt>
                <dd className="font-mono font-medium text-orbit-navy">
                  {Number(odometerKm || 0).toLocaleString()} km
                </dd>
              </div>
            </dl>
          </Card>
        </div>
      </div>
    </div>
  );
}
