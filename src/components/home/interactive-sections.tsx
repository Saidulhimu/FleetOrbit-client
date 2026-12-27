'use client';

import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  MapPin,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { OrbitRing } from '@/components/ui/orbit-ring';
import { cn } from '@/lib/utils';

const MARQUEE_SERVICES = [
  'Standard Commercial Freight',
  'Express Priority Delivery',
  'Inter-City Linehaul',
  'Warehousing & Cross-Docking',
  'Corporate Scheduled Contracts',
  'Cash on Delivery (COD) Settlement',
  'Verified OTP & Photo Handover',
  'Heavy Cargo & Pallet Transport',
  'Retail & E-Commerce Fulfillment',
  'Dedicated Route Planning',
];

export function ServiceMarquee() {
  return (
    <section
      className="fo-marquee-wrapper relative overflow-hidden border-y border-white/10 bg-orbit-navy py-4 text-white"
      aria-label="Fleet Orbit services overview"
    >
      <div className="fo-marquee-track items-center gap-8 pr-8">
        {[...MARQUEE_SERVICES, ...MARQUEE_SERVICES].map((item, idx) => (
          <div key={`${item}-${idx}`} className="flex shrink-0 items-center gap-8">
            <span className="flex items-center gap-2.5 text-sm font-medium tracking-wide text-slate-100">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-live" aria-hidden="true" />
              {item}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

export function ControlRoomWidget() {
  const [weightKg, setWeightKg] = useState(720);
  const [volumeL, setVolumeL] = useState(2400);
  const maxWeightKg = 1000;
  const maxVolumeL = 4000;
  const overflows = weightKg > maxWeightKg || volumeL > maxVolumeL;

  return (
    <div className="overflow-hidden rounded-2xl border border-white/15 bg-orbit-navy-soft/90 p-6 text-white shadow-2xl sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-5">
        <div className="flex items-center gap-3">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-electric-blue/20 text-emerald-live">
            <Truck className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-emerald-live">
              Live Load Planning Preview
            </p>
            <h3 className="font-display text-lg font-bold text-white">
              Vehicle Safety &amp; Capacity Meter
            </h3>
          </div>
        </div>

        <span
          className={cn(
            'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold',
            overflows
              ? 'border-red-400/40 bg-red-500/15 text-red-200'
              : 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200',
          )}
        >
          {overflows ? (
            <>
              <AlertTriangle className="h-3.5 w-3.5" />
              Load Exceeds Safe Limit
            </>
          ) : (
            <>
              <CheckCircle2 className="h-3.5 w-3.5" />
              Cleared for Dispatch
            </>
          )}
        </span>
      </div>

      <div className="mt-7 grid items-center gap-8 md:grid-cols-12">
        <div className="flex flex-col items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] p-6 md:col-span-5">
          <OrbitRing
            size={148}
            currentWeightG={weightKg * 1000}
            maxWeightG={maxWeightKg * 1000}
            currentVolumeMl={volumeL * 1000}
            maxVolumeMl={maxVolumeL * 1000}
            showLegend={false}
          />
          <div className="mt-4 grid w-full grid-cols-2 gap-3 text-center text-xs">
            <div className="rounded-lg bg-white/5 py-2">
              <p className="text-slate-400">Weight</p>
              <p className="mt-0.5 font-mono font-bold text-white">
                {weightKg} / {maxWeightKg} kg
              </p>
            </div>
            <div className="rounded-lg bg-white/5 py-2">
              <p className="text-slate-400">Space</p>
              <p className="mt-0.5 font-mono font-bold text-white">
                {volumeL} / {maxVolumeL} L
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-6 md:col-span-7">
          <div>
            <div className="mb-2 flex justify-between text-xs font-medium text-slate-200">
              <label htmlFor="preview-weight">Cargo Weight</label>
              <span className="font-mono font-bold text-emerald-live">{weightKg} kg</span>
            </div>
            <input
              id="preview-weight"
              type="range"
              min={100}
              max={1300}
              step={50}
              value={weightKg}
              onChange={(e) => setWeightKg(Number(e.target.value))}
              className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-white/15 accent-electric-blue"
            />
          </div>

          <div>
            <div className="mb-2 flex justify-between text-xs font-medium text-slate-200">
              <label htmlFor="preview-volume">Cargo Volume</label>
              <span className="font-mono font-bold text-emerald-live">{volumeL} L</span>
            </div>
            <input
              id="preview-volume"
              type="range"
              min={400}
              max={4800}
              step={200}
              value={volumeL}
              onChange={(e) => setVolumeL(Number(e.target.value))}
              className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-white/15 accent-emerald-live"
            />
          </div>

          <div className="grid gap-3 pt-1 sm:grid-cols-2">
            <div className="flex items-start gap-2.5 rounded-lg border border-white/10 bg-white/[0.04] p-3">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-live" />
              <div className="text-xs">
                <p className="font-semibold text-white">Cargo Protection</p>
                <p className="mt-0.5 text-slate-300">
                  Every vehicle stays strictly within rated safety limits.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5 rounded-lg border border-white/10 bg-white/[0.04] p-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-electric-blue" />
              <div className="text-xs">
                <p className="font-semibold text-white">Smart Route Pairing</p>
                <p className="mt-0.5 text-slate-300">
                  Right truck and certified driver assigned automatically.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const FAQS = [
  {
    q: 'How does Fleet Orbit calculate shipping costs?',
    a: 'Your quote is calculated transparently in Bangladeshi Taka (BDT) based on route distance, actual cargo weight, and space required. Once you confirm your booking, your rate is locked so there are never surprise surcharges at delivery.',
  },
  {
    q: 'How do you keep fragile or high-value cargo safe from overloading?',
    a: 'Every truck in our fleet has a strict weight and volume limit. Before dispatch, our operations team verifies that your shipment fits safely within vehicle capacity so cargo is never crushed or delayed due to unsafe loading.',
  },
  {
    q: 'Can I pay with Cash on Delivery (COD) or online?',
    a: 'Yes. Fleet Orbit supports both secure online payment and Cash on Delivery (COD). Every payment is verified and paired with a clear digital invoice inside your account.',
  },
  {
    q: 'How does verified delivery confirmation work?',
    a: 'At the destination, your recipient confirms receipt with a one-time passcode along with digital signature or photo proof — eliminating disputes and giving you an instant delivery record.',
  },
  {
    q: 'Which areas of Bangladesh do you cover?',
    a: 'Our primary hubs serve Dhaka, Chattogram, Sylhet, Rajshahi, Khulna, Barishal, Rangpur, and Mymensingh, with scheduled linehaul and last-mile connections reaching all 64 districts.',
  },
];

export function FaqAccordion() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="divide-y divide-border-subtle overflow-hidden rounded-2xl border border-border-subtle bg-surface shadow-sm">
      {FAQS.map((item, idx) => {
        const isOpen = openIdx === idx;
        return (
          <div key={item.q}>
            <button
              type="button"
              onClick={() => setOpenIdx(isOpen ? null : idx)}
              className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left text-sm font-semibold text-orbit-navy transition-colors hover:bg-slate-50 sm:text-base"
              aria-expanded={isOpen}
            >
              <span>{item.q}</span>
              <ChevronDown
                className={cn(
                  'h-4 w-4 shrink-0 text-muted transition-transform duration-200',
                  isOpen && 'rotate-180 text-electric-blue',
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
