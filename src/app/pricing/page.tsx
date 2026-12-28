'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  Calculator,
  CheckCircle2,
  FileText,
  ShieldCheck,
  Truck,
  Wallet,
  Zap,
} from 'lucide-react';
import { PublicFooter, PublicHeader } from '@/components/layout/public-shell';
import { Field, Input } from '@/components/ui/primitives';
import { apiRequest } from '@/lib/api-client';
import { formatBdtFromPaisa } from '@/lib/format';
import { cn } from '@/lib/utils';

interface PricingRate {
  id: string;
  name: string;
  serviceType: string;
  baseFeePaisa: string;
  perKmPaisa: string;
  perKgPaisa: string;
  dimDivisorMl: number;
  isActive: boolean;
}

const SERVICE_DESCRIPTIONS: Record<string, { label: string; blurb: string; perks: string[] }> = {
  STANDARD: {
    label: 'Scheduled Delivery',
    blurb: 'Ideal for everyday commercial freight, retail restocks, and inter-city cargo.',
    perks: [
      'Locked upfront quote upon booking',
      'Balanced weight & volume safety check',
      'Verified OTP & digital proof of delivery',
      'Online payment or Cash on Delivery (COD)',
    ],
  },
  EXPRESS: {
    label: 'Priority Lane',
    blurb: 'Built for urgent consignments needing faster dispatch and closer monitoring.',
    perks: [
      'Priority queue vehicle assignment',
      'Faster metro & inter-city departure windows',
      'Proactive operations support on active routes',
      'Instant digital invoice & delivery receipt',
    ],
  },
};

const CORRIDOR_PRESETS = [
  { label: 'Intra-Dhaka', km: 15 },
  { label: 'Dhaka → Chattogram', km: 250 },
  { label: 'Dhaka → Sylhet', km: 245 },
  { label: 'Dhaka → Khulna', km: 215 },
  { label: 'Dhaka → Rajshahi', km: 260 },
];

export default function PricingPage() {
  const [selectedService, setSelectedService] = useState<'STANDARD' | 'EXPRESS'>('STANDARD');
  const [distanceKm, setDistanceKm] = useState(120);
  const [weightKg, setWeightKg] = useState(25);
  const [volumeL, setVolumeL] = useState(80);

  const ratesQuery = useQuery({
    queryKey: ['public-pricing'],
    queryFn: () => apiRequest<PricingRate[]>('/pricing'),
    staleTime: 5 * 60_000,
    refetchOnMount: false,
  });

  const activeRates = (ratesQuery.data?.data ?? []).filter((r) => r.isActive);
  const selectedRate =
    activeRates.find((r) => r.serviceType === selectedService) ?? activeRates[0];

  const estimate = (() => {
    if (!selectedRate) return null;
    const dimWeightG = Math.ceil((volumeL * 1000) / Math.max(1, selectedRate.dimDivisorMl));
    const billableG = Math.max(Math.round(weightKg * 1000), dimWeightG);
    const estDistM = Math.ceil(distanceKm * 1000 * 1.3);
    const distCharge = Math.ceil((estDistM * Number(selectedRate.perKmPaisa)) / 1000);
    const wtCharge = Math.ceil((billableG * Number(selectedRate.perKgPaisa)) / 1000);
    return {
      billableKg: (billableG / 1000).toFixed(1),
      estKm: (estDistM / 1000).toFixed(0),
      base: BigInt(selectedRate.baseFeePaisa),
      dist: BigInt(distCharge),
      wt: BigInt(wtCharge),
      total: BigInt(selectedRate.baseFeePaisa) + BigInt(distCharge) + BigInt(wtCharge),
    };
  })();

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <PublicHeader />
      <main>
        {/* Hero */}
        <section className="relative overflow-hidden bg-orbit-navy py-20 text-white">
          <div className="fo-bg-grid-light absolute inset-0 opacity-60" />
          <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-semibold uppercase tracking-widest text-emerald-live">
              Transparent Pricing
            </p>
            <h1 className="mt-3 max-w-2xl font-display text-4xl font-bold leading-tight sm:text-5xl">
              Simple, upfront BDT rates. No hidden charges.
            </h1>
            <p className="mt-4 max-w-2xl text-base text-slate-300">
              Every quote is calculated fairly from route distance, cargo weight, and space needed
              — and locked in once you confirm your booking.
            </p>
          </div>
        </section>

        {/* Rate Cards */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-3xl font-bold text-orbit-navy">
                Current Shipping Tariffs
              </h2>
              <p className="mt-1.5 text-sm text-muted">
                All prices listed in Bangladeshi Taka (BDT).
              </p>
            </div>
            <Link
              href="/contact"
              className="text-sm font-semibold text-electric-blue hover:underline"
            >
              Need custom volume rates? Contact sales →
            </Link>
          </div>

          <div className="mt-10 grid gap-8 md:grid-cols-2">
            {activeRates.length === 0 ? (
              <div className="col-span-full rounded-2xl border border-border-subtle bg-surface p-8 text-center">
                <p className="text-sm text-muted">
                  Live rate tables are currently loading. Please check back in a moment or sign in
                  to request an instant quote.
                </p>
              </div>
            ) : (
              activeRates.map((rate) => {
                const isExpress = rate.serviceType === 'EXPRESS';
                const meta = SERVICE_DESCRIPTIONS[rate.serviceType] ?? SERVICE_DESCRIPTIONS.STANDARD!;
                return (
                  <article
                    key={rate.id}
                    className={cn(
                      'flex flex-col justify-between rounded-2xl border p-8 shadow-sm transition-shadow hover:shadow-lg',
                      isExpress
                        ? 'border-orbit-navy bg-orbit-navy text-white'
                        : 'border-border-subtle bg-surface text-ink',
                    )}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <div
                          className={cn(
                            'inline-flex h-11 w-11 items-center justify-center rounded-xl',
                            isExpress ? 'bg-white/10 text-emerald-live' : 'bg-orbit-navy text-white',
                          )}
                        >
                          {isExpress ? <Zap className="h-5 w-5" /> : <Truck className="h-5 w-5" />}
                        </div>
                        <span
                          className={cn(
                            'rounded-full px-3 py-1 text-xs font-semibold',
                            isExpress
                              ? 'bg-emerald-live/20 text-emerald-live'
                              : 'bg-blue-50 text-electric-blue',
                          )}
                        >
                          {meta.label}
                        </span>
                      </div>

                      <h3
                        className={cn(
                          'mt-5 font-display text-2xl font-bold',
                          isExpress ? 'text-white' : 'text-orbit-navy',
                        )}
                      >
                        {rate.name}
                      </h3>
                      <p className={cn('mt-2 text-sm', isExpress ? 'text-slate-300' : 'text-muted')}>
                        {meta.blurb}
                      </p>

                      <div
                        className={cn(
                          'mt-6 grid grid-cols-3 gap-3 rounded-xl p-4 text-center',
                          isExpress ? 'bg-white/[0.06]' : 'bg-canvas',
                        )}
                      >
                        <div>
                          <p className={cn('text-[11px]', isExpress ? 'text-slate-300' : 'text-muted')}>
                            Base Fee
                          </p>
                          <p
                            className={cn(
                              'mt-1 font-mono text-sm font-bold',
                              isExpress ? 'text-white' : 'text-orbit-navy',
                            )}
                          >
                            {formatBdtFromPaisa(rate.baseFeePaisa)}
                          </p>
                        </div>
                        <div>
                          <p className={cn('text-[11px]', isExpress ? 'text-slate-300' : 'text-muted')}>
                            Per km
                          </p>
                          <p
                            className={cn(
                              'mt-1 font-mono text-sm font-bold',
                              isExpress ? 'text-white' : 'text-orbit-navy',
                            )}
                          >
                            {formatBdtFromPaisa(rate.perKmPaisa)}
                          </p>
                        </div>
                        <div>
                          <p className={cn('text-[11px]', isExpress ? 'text-slate-300' : 'text-muted')}>
                            Per kg
                          </p>
                          <p
                            className={cn(
                              'mt-1 font-mono text-sm font-bold',
                              isExpress ? 'text-white' : 'text-orbit-navy',
                            )}
                          >
                            {formatBdtFromPaisa(rate.perKgPaisa)}
                          </p>
                        </div>
                      </div>

                      <ul className="mt-6 space-y-2.5 text-sm">
                        {meta.perks.map((perk) => (
                          <li key={perk} className="flex items-start gap-2.5">
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-live" />
                            <span className={isExpress ? 'text-slate-200' : 'text-ink'}>{perk}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-8">
                      <Link
                        href="/register"
                        className={cn(
                          'inline-flex w-full items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold transition-colors',
                          isExpress
                            ? 'bg-electric-blue text-white hover:bg-electric-blue-hover'
                            : 'bg-orbit-navy text-white hover:bg-orbit-navy-soft',
                        )}
                      >
                        Book {rate.name}
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </section>

        {/* Interactive Cost Estimator */}
        <section className="border-y border-border-subtle bg-surface py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-electric-blue">
                  <Calculator className="h-4 w-4" />
                  Cost Estimator
                </div>
                <h2 className="mt-2 font-display text-3xl font-bold text-orbit-navy">
                  Estimate your shipment in seconds
                </h2>
                <p className="mt-1.5 text-sm text-muted">
                  Enter your route distance and cargo details for a quick approximate cost.
                </p>
              </div>

              <div className="inline-flex rounded-lg border border-border-subtle bg-canvas p-1">
                {(['STANDARD', 'EXPRESS'] as const).map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => setSelectedService(tier)}
                    className={cn(
                      'rounded-md px-4 py-1.5 text-xs font-semibold transition-colors',
                      selectedService === tier
                        ? 'bg-orbit-navy text-white'
                        : 'text-muted hover:text-orbit-navy',
                    )}
                  >
                    {tier === 'STANDARD' ? 'Standard' : 'Express'}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-muted">Popular BD corridors:</span>
              {CORRIDOR_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setDistanceKm(preset.km)}
                  className={cn(
                    'rounded-full border px-3 py-1 text-xs font-medium transition-colors',
                    distanceKm === preset.km
                      ? 'border-electric-blue bg-blue-50 text-electric-blue'
                      : 'border-border-subtle bg-canvas text-ink hover:border-electric-blue/40 hover:bg-surface',
                  )}
                >
                  {preset.label} (~{preset.km} km)
                </button>
              ))}
            </div>

            <div className="mt-6 grid items-stretch gap-8 lg:grid-cols-12">
              <div className="grid gap-6 rounded-2xl border border-border-subtle bg-canvas/60 p-6 sm:grid-cols-3 sm:p-8 lg:col-span-7">
                <Field label="Distance (km)" hint="Approximate route length">
                  <Input
                    type="number"
                    min={1}
                    max={1000}
                    value={distanceKm}
                    onChange={(e) => setDistanceKm(Math.max(1, Number(e.target.value) || 1))}
                    className="font-mono"
                  />
                </Field>
                <Field label="Weight (kg)" hint="Total shipment weight">
                  <Input
                    type="number"
                    min={1}
                    max={25000}
                    value={weightKg}
                    onChange={(e) => setWeightKg(Math.max(1, Number(e.target.value) || 1))}
                    className="font-mono"
                  />
                </Field>
                <Field label="Volume (L)" hint="Space required in truck">
                  <Input
                    type="number"
                    min={1}
                    max={50000}
                    value={volumeL}
                    onChange={(e) => setVolumeL(Math.max(1, Number(e.target.value) || 1))}
                    className="font-mono"
                  />
                </Field>

                <div className="sm:col-span-3 rounded-xl bg-surface p-4 text-xs text-muted border border-border-subtle">
                  Pricing uses whichever is higher between actual weight and volumetric space so
                  light, bulky cargo is quoted fairly alongside dense freight.
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-2xl bg-orbit-navy p-8 text-white shadow-xl lg:col-span-5">
                {estimate ? (
                  <>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-widest text-slate-300">
                        Estimated Cost · {selectedRate?.name}
                      </p>
                      <p className="mt-3 font-display text-4xl font-bold text-emerald-live">
                        {formatBdtFromPaisa(estimate.total)}
                      </p>
                      <div className="mt-6 space-y-2.5 border-t border-white/15 pt-5 text-sm text-slate-200">
                        <div className="flex justify-between">
                          <span className="text-slate-400">Base Dispatch Fee</span>
                          <span className="font-mono">{formatBdtFromPaisa(estimate.base)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Road Distance (~{estimate.estKm} km)</span>
                          <span className="font-mono">{formatBdtFromPaisa(estimate.dist)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Billable Weight ({estimate.billableKg} kg)</span>
                          <span className="font-mono">{formatBdtFromPaisa(estimate.wt)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-8">
                      <Link
                        href="/register"
                        className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-electric-blue px-5 py-3 text-sm font-semibold text-white hover:bg-electric-blue-hover"
                      >
                        Lock Your Official Quote
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                      <p className="mt-2.5 text-center text-[11px] text-slate-400">
                        Final exact quote is confirmed during booking.
                      </p>
                    </div>
                  </>
                ) : (
                  <p className="my-auto text-sm text-slate-300">
                    Loading live rate card to calculate your estimate...
                  </p>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Billing Promises */}
        <section className="mx-auto grid max-w-7xl gap-6 px-4 py-16 sm:grid-cols-3 sm:px-6 lg:px-8">
          {[
            {
              icon: Wallet,
              title: 'Flexible Payment Options',
              body: 'Pay online securely when booking or settle via Cash on Delivery (COD) with full tracking.',
            },
            {
              icon: ShieldCheck,
              title: 'Price Lock Guarantee',
              body: 'Your confirmed booking rate never changes even if standard market tariffs adjust later.',
            },
            {
              icon: FileText,
              title: 'Instant Digital Invoices',
              body: 'Every completed delivery generates a clean, downloadable receipt inside your account.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-border-subtle bg-surface p-7 shadow-sm"
              >
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-electric-blue">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-display text-lg font-bold text-orbit-navy">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{item.body}</p>
              </div>
            );
          })}
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
