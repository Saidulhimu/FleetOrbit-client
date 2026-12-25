'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Calculator, CheckCircle2 } from 'lucide-react';
import { PublicFooter, PublicHeader } from '@/components/layout/public-shell';
import { Card, Field, Input } from '@/components/ui/primitives';
import { apiRequest } from '@/lib/api-client';
import { formatBdtFromPaisa } from '@/lib/format';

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

export default function PricingPage() {
  const [distanceKm, setDistanceKm] = useState(120);
  const [weightKg, setWeightKg] = useState(25);
  const [volumeL, setVolumeL] = useState(80);

  const ratesQuery = useQuery({
    queryKey: ['public-pricing'],
    queryFn: () => apiRequest<PricingRate[]>('/pricing'),
  });

  const activeRates = (ratesQuery.data?.data ?? []).filter((r) => r.isActive);
  const stdRate = activeRates.find((r) => r.serviceType === 'STANDARD') ?? activeRates[0];

  const estimatePaisa = (() => {
    if (!stdRate) return null;
    const dimWeightG = Math.ceil((volumeL * 1000) / Math.max(1, stdRate.dimDivisorMl));
    const billableG = Math.max(Math.round(weightKg * 1000), dimWeightG);
    const estDistM = Math.ceil(distanceKm * 1000 * 1.3);
    const distCharge = Math.ceil((estDistM * Number(stdRate.perKmPaisa)) / 1000);
    const wtCharge = Math.ceil((billableG * Number(stdRate.perKgPaisa)) / 1000);
    return {
      billableKg: (billableG / 1000).toFixed(2),
      estKm: (estDistM / 1000).toFixed(1),
      base: BigInt(stdRate.baseFeePaisa),
      dist: BigInt(distCharge),
      wt: BigInt(wtCharge),
      total: BigInt(stdRate.baseFeePaisa) + BigInt(distCharge) + BigInt(wtCharge),
    };
  })();

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <PublicHeader />
      <main>
        <section className="bg-orbit-navy py-16 text-white">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-orbit-accent">
              Transparent BDT Pricing
            </p>
            <h1 className="mt-2 font-display text-4xl font-bold">
              Server-calculated quotes. Zero guesswork.
            </h1>
            <p className="mt-3 max-w-2xl text-base text-slate-300">
              All rates are stored in exact integer paisa (BDT) and locked as an immutable snapshot
              when a customer confirms booking.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <h2 className="font-display text-2xl font-bold text-orbit-navy">Live Configured Rates</h2>
          <p className="mt-1 text-sm text-muted">Fetched directly from the Fleet Orbit database.</p>

          <div className="mt-6 grid gap-6 md:grid-cols-2">
            {activeRates.length === 0 ? (
              <Card>
                <p className="text-sm text-muted">
                  Active BDT pricing rates will appear here once the API server is connected.
                </p>
              </Card>
            ) : (
              activeRates.map((rate) => (
                <Card key={rate.id} className="space-y-4 p-6">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-xl font-bold text-orbit-navy">{rate.name}</h3>
                    <span className="rounded-full bg-teal-50 px-3 py-1 font-mono text-xs font-semibold text-teal-800">
                      {rate.serviceType}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-3 rounded-lg bg-canvas p-4 text-center">
                    <div>
                      <p className="text-[11px] text-muted">Base Fee</p>
                      <p className="mt-0.5 font-mono text-sm font-bold text-orbit-navy">
                        {formatBdtFromPaisa(rate.baseFeePaisa)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-muted">Per km</p>
                      <p className="mt-0.5 font-mono text-sm font-bold text-orbit-navy">
                        {formatBdtFromPaisa(rate.perKmPaisa)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-muted">Per kg</p>
                      <p className="mt-0.5 font-mono text-sm font-bold text-orbit-navy">
                        {formatBdtFromPaisa(rate.perKgPaisa)}
                      </p>
                    </div>
                  </div>
                  <ul className="space-y-1.5 text-xs text-muted">
                    <li className="flex items-center gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-status-success" />
                      Dimensional divisor: {rate.dimDivisorMl} ml/g ({rate.dimDivisorMl * 1000} ml per kg)
                    </li>
                    <li className="flex items-center gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-status-success" />
                      Historical bookings are never altered by future rate edits
                    </li>
                  </ul>
                </Card>
              ))
            )}
          </div>
        </section>

        {/* Interactive Estimator */}
        <section className="border-y border-border-subtle bg-surface py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="flex items-center gap-2">
              <Calculator className="h-5 w-5 text-signal-orange" />
              <h2 className="font-display text-2xl font-bold text-orbit-navy">
                Quick Estimate Calculator (Illustrative)
              </h2>
            </div>
            <p className="mt-1 text-sm text-muted">
              Final authoritative quote is always generated by <code>POST /api/v1/shipments/quote</code>.
            </p>

            <div className="mt-8 grid gap-6 lg:grid-cols-12">
              <div className="grid gap-4 sm:grid-cols-3 lg:col-span-7">
                <Field label="Direct Distance (km)">
                  <Input
                    type="number"
                    min={1}
                    max={1000}
                    value={distanceKm}
                    onChange={(e) => setDistanceKm(Number(e.target.value) || 1)}
                    className="font-mono"
                  />
                </Field>
                <Field label="Actual Weight (kg)">
                  <Input
                    type="number"
                    min={1}
                    max={25000}
                    value={weightKg}
                    onChange={(e) => setWeightKg(Number(e.target.value) || 1)}
                    className="font-mono"
                  />
                </Field>
                <Field label="Cargo Volume (L)">
                  <Input
                    type="number"
                    min={1}
                    max={50000}
                    value={volumeL}
                    onChange={(e) => setVolumeL(Number(e.target.value) || 1)}
                    className="font-mono"
                  />
                </Field>
              </div>

              <Card className="bg-orbit-navy text-white lg:col-span-5">
                {estimatePaisa ? (
                  <div className="space-y-3">
                    <p className="font-mono text-xs uppercase tracking-wider text-slate-300">
                      Estimated Total ({stdRate?.name})
                    </p>
                    <p className="font-mono text-3xl font-bold text-orbit-accent">
                      {formatBdtFromPaisa(estimatePaisa.total)}
                    </p>
                    <div className="space-y-1 border-t border-white/15 pt-3 font-mono text-xs text-slate-300">
                      <p>Est. road distance (×1.3): {estimatePaisa.estKm} km</p>
                      <p>Billable weight: {estimatePaisa.billableKg} kg</p>
                      <p>
                        Base {formatBdtFromPaisa(estimatePaisa.base)} + Dist{' '}
                        {formatBdtFromPaisa(estimatePaisa.dist)} + Wt{' '}
                        {formatBdtFromPaisa(estimatePaisa.wt)}
                      </p>
                    </div>
                    <Link
                      href="/register"
                      className="mt-2 inline-flex items-center gap-2 rounded-md bg-signal-orange px-4 py-2 text-xs font-semibold text-white hover:bg-signal-orange-hover"
                    >
                      Get Official Server Quote
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                ) : (
                  <p className="text-sm text-slate-300">Waiting for active rate data...</p>
                )}
              </Card>
            </div>
          </div>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
