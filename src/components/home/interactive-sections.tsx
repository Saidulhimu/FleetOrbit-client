'use client';

import { useState } from 'react';
import { AlertTriangle, CheckCircle2, ChevronDown } from 'lucide-react';
import { OrbitRing } from '@/components/ui/orbit-ring';
import { cn } from '@/lib/utils';

export function OrbitRingPreview() {
  const [weightKg, setWeightKg] = useState(700);
  const [volumeL, setVolumeL] = useState(2200);
  const maxWeightKg = 1000;
  const maxVolumeL = 4000;
  const overflows = weightKg > maxWeightKg || volumeL > maxVolumeL;

  return (
    <div className="rounded-xl border border-border-subtle bg-surface p-6 shadow-sm sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-4">
        <div>
          <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-signal-orange">
            Interactive Preview · Orbit Hauler 1000
          </span>
          <h3 className="mt-0.5 font-display text-lg font-bold text-orbit-navy">
            Dual-Ring Capacity Guardrail
          </h3>
        </div>
        <span
          className={cn(
            'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold',
            overflows
              ? 'border-red-200 bg-red-50 text-status-danger'
              : 'border-emerald-200 bg-emerald-50 text-status-success',
          )}
        >
          {overflows ? (
            <>
              <AlertTriangle className="h-3.5 w-3.5" />
              Server Blocks Assignment (422)
            </>
          ) : (
            <>
              <CheckCircle2 className="h-3.5 w-3.5" />
              Eligible for Dispatch
            </>
          )}
        </span>
      </div>

      <div className="mt-6 grid items-center gap-8 md:grid-cols-2">
        <div className="flex justify-center">
          <OrbitRing
            size={140}
            currentWeightG={weightKg * 1000}
            maxWeightG={maxWeightKg * 1000}
            currentVolumeMl={volumeL * 1000}
            maxVolumeMl={maxVolumeL * 1000}
          />
        </div>

        <div className="space-y-5">
          <div>
            <div className="mb-1.5 flex justify-between text-xs font-medium">
              <label htmlFor="preview-weight">Simulated Load Weight (kg)</label>
              <span className="font-mono font-bold text-orbit-navy">
                {weightKg} / {maxWeightKg} kg
              </span>
            </div>
            <input
              id="preview-weight"
              type="range"
              min={100}
              max={1300}
              step={50}
              value={weightKg}
              onChange={(e) => setWeightKg(Number(e.target.value))}
              className="w-full accent-signal-orange"
            />
          </div>

          <div>
            <div className="mb-1.5 flex justify-between text-xs font-medium">
              <label htmlFor="preview-volume">Simulated Cargo Volume (L)</label>
              <span className="font-mono font-bold text-orbit-navy">
                {volumeL} / {maxVolumeL} L
              </span>
            </div>
            <input
              id="preview-volume"
              type="range"
              min={400}
              max={4800}
              step={200}
              value={volumeL}
              onChange={(e) => setVolumeL(Number(e.target.value))}
              className="w-full accent-orbit-navy"
            />
          </div>

          <p className="rounded-md bg-canvas px-3.5 py-2.5 text-xs text-muted">
            Demo preview only. In live dispatch, the Express + PostgreSQL API re-checks exact
            integer grams and millilitres inside a <code>FOR UPDATE</code> transaction.
          </p>
        </div>
      </div>
    </div>
  );
}

const FAQS = [
  {
    q: 'How does Fleet Orbit prevent overloaded vehicles and double-booking?',
    a: 'Every assignment runs inside a PostgreSQL transaction with row-level locks (FOR UPDATE) verifying total shipment weight in grams and volume in millilitres, paired with partial unique indexes guaranteeing one active trip per vehicle, driver, and shipment.',
  },
  {
    q: 'Can customers see exact driver location before delivery?',
    a: 'No. Public tracking reveals city-level origin/destination and milestone status only. Owning customers see exact vehicle coordinates only during the final OUT_FOR_DELIVERY stage.',
  },
  {
    q: 'How are online payments and Cash on Delivery (COD) handled?',
    a: 'Online payments use SSLCommerz sandbox behind a provider adapter and become PAID only after cookie-less server-to-server IPN verification. COD stays COD_DUE until cash collection and settlement are explicitly recorded.',
  },
  {
    q: 'What is required to mark a shipment as delivered?',
    a: 'Standard delivery requires a verified 6-digit hashed OTP (locked after 5 wrong attempts) plus at least one photo or signature reference. Only Admins can execute an audited exception override with a mandatory reason.',
  },
  {
    q: 'Can anyone register as a Dispatcher, Fleet Manager, or Driver?',
    a: 'No. Public registration creates Customer accounts only. Staff accounts are provisioned by Admin through expiring single-use invitation tokens.',
  },
];

export function FaqAccordion() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="divide-y divide-border-subtle rounded-xl border border-border-subtle bg-surface">
      {FAQS.map((item, idx) => {
        const isOpen = openIdx === idx;
        return (
          <div key={item.q}>
            <button
              type="button"
              onClick={() => setOpenIdx(isOpen ? null : idx)}
              className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left text-sm font-semibold text-orbit-navy hover:bg-slate-50"
              aria-expanded={isOpen}
            >
              <span>{item.q}</span>
              <ChevronDown
                className={cn(
                  'h-4 w-4 shrink-0 text-muted transition-transform duration-200',
                  isOpen && 'rotate-180 text-signal-orange',
                )}
              />
            </button>
            {isOpen && (
              <div className="px-6 pb-5 text-sm leading-relaxed text-muted">{item.a}</div>
            )}
          </div>
        );
      })}
    </div>
  );
}
