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

const OTHER_VALUE = '__OTHER__';

const BRAND_MODELS: Record<string, string[]> = {
  Toyota: ['Hiace Cargo', 'TownAce Van', 'LiteAce', 'Dyna 150', 'Dyna 300'],
  Isuzu: ['NPR 71', 'NKR 55', 'NQR 75', 'FVR 34', 'D-Max Pickup'],
  Hino: ['500 Series', '300 Series (Dutro)', 'FG8J', 'AK1J', '700 Series'],
  Tata: ['Ace HT', 'Ace Gold', 'Super Ace', 'EX2 407', 'LPT 1109', 'Prima 2518'],
  'Ashok Leyland': ['Partner 6-Tyre', 'Dost+', 'Bada Dost', 'Ecomet 1214', 'Boss 1115'],
  'Mitsubishi Fuso': ['Canter FE83', 'Canter FE85', 'Fighter FK61', 'Super Great'],
  Eicher: ['Pro 2049', 'Pro 2095XP', 'Pro 3015', 'Pro 1059'],
  Suzuki: ['Super Carry', 'Every Cargo', 'Carry Truck'],
  Mahindra: ['Bolero Pickup', 'Jeeto Plus', 'Furio 11'],
};

const BRAND_NAMES = Object.keys(BRAND_MODELS);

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

const FLEET_NAME_SUGGESTIONS = VEHICLE_PRESETS.map((p) => p.fleetName);

export default function NewVehiclePage() {
  const router = useRouter();
  const { pushToast } = useToast();
  const [activePreset, setActivePreset] = useState<string>('small-truck');
  const [regNo, setRegNo] = useState('');
  const [name, setName] = useState('Orbit Hauler 1000');
  const [type, setType] = useState<VehiclePreset['type']>('TRUCK_SMALL');
  const [selectedMake, setSelectedMake] = useState<string>('Isuzu');
  const [customMake, setCustomMake] = useState('');
  const [selectedModel, setSelectedModel] = useState<string>('NPR 71');
  const [customModel, setCustomModel] = useState('');
  const [requiredLicence, setRequiredLicence] = useState<VehiclePreset['requiredLicence']>('MEDIUM');
  const [maxWeightKg, setMaxWeightKg] = useState('1000');
  const [maxVolumeL, setMaxVolumeL] = useState('4000');
  const [odometerKm, setOdometerKm] = useState('0');
  const [submitting, setSubmitting] = useState(false);

  const availableModels =
    selectedMake !== OTHER_VALUE ? (BRAND_MODELS[selectedMake] ?? []) : [];

  const resolvedMake = selectedMake === OTHER_VALUE ? customMake.trim() : selectedMake;
  const resolvedModel =
    selectedMake === OTHER_VALUE || selectedModel === OTHER_VALUE
      ? customModel.trim()
      : selectedModel;

  function applyPreset(preset: VehiclePreset) {
    setActivePreset(preset.id);
    setName(preset.fleetName);
    setType(preset.type);
    setSelectedMake(preset.make);
    setCustomMake('');
    setSelectedModel(preset.model);
    setCustomModel('');
    setRequiredLicence(preset.requiredLicence);
    setMaxWeightKg(preset.maxWeightKg);
    setMaxVolumeL(preset.maxVolumeL);
  }

  function handleMakeChange(nextMake: string) {
    setSelectedMake(nextMake);
    if (nextMake === OTHER_VALUE) {
      setSelectedModel(OTHER_VALUE);
      setCustomModel('');
    } else {
      const models = BRAND_MODELS[nextMake] ?? [];
      setSelectedModel(models[0] ?? OTHER_VALUE);
      setCustomMake('');
      setCustomModel('');
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!resolvedMake || !resolvedModel) {
      pushToast({
        variant: 'error',
        title: 'Missing brand or model',
        description: 'Select or enter both the vehicle brand and model.',
      });
      return;
    }

    setSubmitting(true);
    try {
      await apiRequest('/vehicles', {
        method: 'POST',
        body: {
          regNo: regNo.trim().toUpperCase(),
          name: name.trim(),
          type,
          make: resolvedMake,
          model: resolvedModel,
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
        description="Choose a standard fleet template or select custom brand and model options."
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
            <Field label="Fleet Name" hint="Keep suggested name or customize">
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

            <div className="space-y-2">
              <Field label="Make / Brand">
                <Select
                  value={selectedMake}
                  onChange={(e) => handleMakeChange(e.target.value)}
                >
                  {BRAND_NAMES.map((brand) => (
                    <option key={brand} value={brand}>
                      {brand}
                    </option>
                  ))}
                  <option value={OTHER_VALUE}>Other (Enter custom)</option>
                </Select>
              </Field>
              {selectedMake === OTHER_VALUE && (
                <Input
                  required
                  value={customMake}
                  onChange={(e) => setCustomMake(e.target.value)}
                  placeholder="Enter brand name"
                />
              )}
            </div>

            <div className="space-y-2">
              <Field label="Model">
                <Select
                  value={selectedMake === OTHER_VALUE ? OTHER_VALUE : selectedModel}
                  onChange={(e) => setSelectedModel(e.target.value)}
                  disabled={selectedMake === OTHER_VALUE}
                >
                  {availableModels.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                  <option value={OTHER_VALUE}>Other (Enter custom)</option>
                </Select>
              </Field>
              {(selectedMake === OTHER_VALUE || selectedModel === OTHER_VALUE) && (
                <Input
                  required
                  value={customModel}
                  onChange={(e) => setCustomModel(e.target.value)}
                  placeholder="Enter model name"
                />
              )}
            </div>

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
                  {resolvedMake || resolvedModel ? `${resolvedMake} ${resolvedModel}`.trim() : '—'}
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
