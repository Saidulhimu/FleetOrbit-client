'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  CheckCircle2,
  ChevronDown,
  Factory,
  HeartPulse,
  MapPin,
  ShieldCheck,
  ShoppingBag,
  Store,
  Truck,
  Wrench,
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

const HUB_NODES = [
  {
    city: 'Dhaka Central',
    role: 'National HQ & Primary Cross-Dock',
    departures: '18 Daily Departures',
    transit: 'Same-Day Metro',
    corridor: 'Gazipur · Narayanganj · Savar',
  },
  {
    city: 'Chattogram Port',
    role: 'Commercial & Sea-Port Corridor',
    departures: '12 Daily Departures',
    transit: 'Next-Day Express',
    corridor: 'Agrabad · EPZ · Cumilla',
  },
  {
    city: 'Sylhet',
    role: 'Northeast Distribution Hub',
    departures: '6 Daily Departures',
    transit: '18–24 hrs',
    corridor: 'Moulvibazar · Habiganj · Sunamganj',
  },
  {
    city: 'Rajshahi',
    role: 'Northwest Freight Station',
    departures: '6 Daily Departures',
    transit: '24 hrs',
    corridor: 'Bogura · Natore · Chapainawabganj',
  },
  {
    city: 'Khulna',
    role: 'Southwest Logistics Center',
    departures: '5 Daily Departures',
    transit: '24 hrs',
    corridor: 'Jashore · Mongla · Satkhira',
  },
  {
    city: 'Rangpur',
    role: 'Northern Regional Depot',
    departures: '4 Daily Departures',
    transit: '24–36 hrs',
    corridor: 'Dinajpur · Saidpur · Kurigram',
  },
  {
    city: 'Barishal',
    role: 'Southern River-Belt Link',
    departures: '4 Daily Departures',
    transit: '24 hrs',
    corridor: 'Faridpur · Patuakhali · Bhola',
  },
  {
    city: 'Mymensingh',
    role: 'Central-North Cross-Dock',
    departures: '5 Daily Departures',
    transit: '12–18 hrs',
    corridor: 'Jamalpur · Tangail · Netrokona',
  },
];

export function BangladeshCorridorExplorer() {
  const [selectedCity, setSelectedCity] = useState(HUB_NODES[0]!.city);
  const activeHub = HUB_NODES.find((h) => h.city === selectedCity) ?? HUB_NODES[0]!;

  return (
    <div className="grid items-stretch gap-8 lg:grid-cols-12">
      {/* Left: Visual command map card */}
      <div className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-orbit-navy text-white shadow-xl lg:col-span-6">
        <div className="relative min-h-[290px] flex-1">
          <Image
            src="/images/hero-dispatch.webp"
            alt="Fleet Orbit Bangladesh hub network command center"
            fill
            loading="lazy"
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B1B33] via-[#0B1B33]/40 to-transparent" />
          <div className="absolute top-4 left-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-orbit-navy/80 px-3 py-1 text-[11px] font-semibold text-emerald-live backdrop-blur-sm">
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-live text-emerald-live fo-pulse-dot" />
            8 Active Division Hubs
          </div>
        </div>

        <div className="relative z-10 border-t border-white/10 bg-orbit-navy-soft/95 p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-emerald-live">
                Selected Regional Hub
              </p>
              <h3 className="mt-1 font-display text-2xl font-bold text-white">{activeHub.city}</h3>
              <p className="mt-0.5 text-sm text-slate-300">{activeHub.role}</p>
            </div>
            <span className="rounded-full bg-electric-blue/20 px-3 py-1 font-mono text-xs font-semibold text-blue-200">
              {activeHub.transit}
            </span>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-lg border border-white/10 bg-white/[0.04] p-3">
              <p className="text-slate-400">Schedule</p>
              <p className="mt-0.5 font-mono font-semibold text-white">{activeHub.departures}</p>
            </div>
            <div className="rounded-lg border border-white/10 bg-white/[0.04] p-3">
              <p className="text-slate-400">Key Links</p>
              <p className="mt-0.5 font-medium text-white">{activeHub.corridor}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right: Clickable hub grid */}
      <div className="grid gap-3 sm:grid-cols-2 lg:col-span-6">
        {HUB_NODES.map((hub) => {
          const isSelected = hub.city === activeHub.city;
          return (
            <button
              key={hub.city}
              type="button"
              onClick={() => setSelectedCity(hub.city)}
              className={cn(
                'flex items-start justify-between gap-3 rounded-xl border p-4 text-left transition-all duration-200',
                isSelected
                  ? '-translate-y-0.5 border-electric-blue bg-blue-50/70 shadow-md'
                  : 'border-border-subtle bg-canvas/70 hover:border-electric-blue/35 hover:bg-surface hover:shadow-sm',
              )}
              aria-pressed={isSelected}
            >
              <div className="flex items-start gap-3">
                <div
                  className={cn(
                    'mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors',
                    isSelected
                      ? 'bg-electric-blue text-white'
                      : 'bg-emerald-50 text-emerald-text',
                  )}
                >
                  <MapPin className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="font-display text-sm font-bold text-orbit-navy">{hub.city}</h4>
                  <p className="text-xs text-muted">{hub.role}</p>
                  <p className="mt-1.5 font-mono text-[11px] font-semibold text-electric-blue">
                    {hub.departures}
                  </p>
                </div>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-text">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-live" />
                Live
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

const INDUSTRY_SHOWCASE = [
  {
    id: 'RMG',
    label: 'RMG & Apparel',
    icon: Factory,
    eyebrow: 'Factory-to-Port Logistics',
    tagline: 'Dependable linehaul from factory gate to Chattogram Port',
    description:
      'Keep export shipments and domestic garment runs strictly on schedule across Gazipur, Ashulia, Narayanganj, and Chattogram. Fixed departure slots, sealed box trucks, and verified weight checks protect every carton.',
    bullets: [
      'Dedicated cab-over covered vans & heavy trucks for bulk cartons',
      'Predictable transit windows aligned with port cutoff schedules',
      'Locked upfront BDT tariffs with itemized corporate invoicing',
    ],
    ctaLabel: 'Request Corporate Quote',
    ctaHref: '/contact',
    metric: '12 Daily Port Runs',
    image: '/images/service-linehaul.webp',
  },
  {
    id: 'ECOM',
    label: 'E-Commerce & Retail',
    icon: ShoppingBag,
    eyebrow: 'Fulfillment & Last-Mile',
    tagline: 'Fast nationwide delivery with verified COD & OTP handover',
    description:
      'Scale your online store or retail chain across all 64 districts with zero delivery disputes. Every order finishes with one-time passcode confirmation, digital receipt proof, and transparent Cash on Delivery settlement.',
    bullets: [
      'Same-day metro delivery & reliable inter-city coverage',
      'Full Cash on Delivery (COD) and online payment support',
      'Instant digital invoices and dispute-free delivery confirmation',
    ],
    ctaLabel: 'Create Business Account',
    ctaHref: '/register',
    metric: '64 Districts Covered',
    image: '/images/hero-delivery.webp',
  },
  {
    id: 'PHARMA',
    label: 'Pharmaceuticals',
    icon: HeartPulse,
    eyebrow: 'Priority Medical Corridors',
    tagline: 'Time-critical deliveries handled with disciplined care',
    description:
      'Urgent medicines, diagnostics, and healthcare supplies cannot afford delays. Our express priority vans and dedicated Dhaka operations desk move sensitive cargo quickly with end-to-end milestone accountability.',
    bullets: [
      'First-in-queue express dispatch for urgent hospital & depot runs',
      'Clean, weather-sealed vehicles with strict load balancing',
      'Proactive operations coordination on active overnight corridors',
    ],
    ctaLabel: 'Explore Express Service',
    ctaHref: '/services#express',
    metric: 'Overnight Inter-City',
    image: '/images/service-express.webp',
  },
  {
    id: 'FMCG',
    label: 'FMCG & Distribution',
    icon: Store,
    eyebrow: 'High-Volume Supply Chain',
    tagline: 'Consistent distributor restocking across every division',
    description:
      'Move fast-moving consumer goods from central warehouses in Dhaka to regional dealers in Sylhet, Rajshahi, Khulna, Rangpur, and Barishal with organized cross-docking and reliable weekly schedules.',
    bullets: [
      'Multi-stop route planning for regional dealer replenishment',
      'Organized hub staging and barcode-verified cargo intake',
      'Zero overloading risk so retail packaging arrives undamaged',
    ],
    ctaLabel: 'Estimate Shipping Cost',
    ctaHref: '/pricing',
    metric: '8 Regional Hubs',
    image: '/images/service-warehouse.webp',
  },
  {
    id: 'INDUSTRIAL',
    label: 'Industrial & Hardware',
    icon: Wrench,
    eyebrow: 'Heavy & Bulk Cargo',
    tagline: 'Heavy-duty freight matched precisely to your cargo load',
    description:
      'From machinery spare parts to electrical equipment and construction hardware, every consignment is paired with an inspected commercial truck that meets strict payload and cargo-volume limits.',
    bullets: [
      'Medium and heavy commercial trucks up to 7,000 kg payload',
      'Preventive safety inspections prior to every long-haul trip',
      'Direct point-to-point transport with signed delivery proof',
    ],
    ctaLabel: 'View Fleet Lineup',
    ctaHref: '/services#fleet',
    metric: 'Up to 7 Tonnes',
    image: '/images/our-company.webp',
  },
];

export function IndustriesShowcase() {
  const [activeId, setActiveId] = useState(INDUSTRY_SHOWCASE[0]!.id);
  const active = INDUSTRY_SHOWCASE.find((item) => item.id === activeId) ?? INDUSTRY_SHOWCASE[0]!;
  const ActiveIcon = active.icon;

  return (
    <div className="space-y-8">
      {/* Tabs */}
      <div
        className="flex flex-wrap justify-center gap-2"
        role="tablist"
        aria-label="Industries we serve"
      >
        {INDUSTRY_SHOWCASE.map((item) => {
          const Icon = item.icon;
          const isSelected = item.id === active.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveId(item.id)}
              className={cn(
                'inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-semibold transition-all duration-200',
                isSelected
                  ? 'border-orbit-navy bg-orbit-navy text-white shadow-md'
                  : 'border-border-subtle bg-surface text-ink hover:border-electric-blue/40 hover:text-electric-blue',
              )}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Active Industry Card */}
      <div
        key={active.id}
        className="fo-hero-in grid overflow-hidden rounded-3xl border border-border-subtle bg-surface shadow-xl lg:grid-cols-12"
      >
        <div className="relative min-h-[260px] lg:col-span-6 lg:min-h-[380px]">
          <Image
            src={active.image}
            alt={`Fleet Orbit ${active.label} logistics solution`}
            fill
            loading="lazy"
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B1B33]/65 via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-[#0B1B33]/10" />
          <div className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full bg-orbit-navy/85 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-sm">
            <ActiveIcon className="h-3.5 w-3.5 text-emerald-live" />
            {active.metric}
          </div>
        </div>

        <div className="flex flex-col justify-between p-7 sm:p-10 lg:col-span-6">
          <div className="space-y-4">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-electric-blue">
              <Building2 className="h-3.5 w-3.5" />
              {active.eyebrow}
            </p>
            <h3 className="font-display text-2xl font-bold text-orbit-navy sm:text-3xl">
              {active.tagline}
            </h3>
            <p className="text-sm leading-relaxed text-muted sm:text-base">{active.description}</p>

            <ul className="space-y-2.5 pt-2 text-sm text-ink">
              {active.bullets.map((bullet) => (
                <li key={bullet} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-text" />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              href={active.ctaHref}
              className="inline-flex items-center gap-2 rounded-lg bg-electric-blue px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-electric-blue-hover"
            >
              {active.ctaLabel}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-text" />
              Insured care &amp; verified handover
            </span>
          </div>
        </div>
      </div>
    </div>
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
            'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-colors',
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
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-live" />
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
    a: 'Yes. Fleet Orbit supports both secure online payment via SSLCommerz and Cash on Delivery (COD). Every payment is verified and paired with a clear digital invoice inside your account.',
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
                  'h-4 w-4 shrink-0 text-muted transition-transform duration-300',
                  isOpen && 'rotate-180 text-electric-blue',
                )}
              />
            </button>
            <div className="fo-accordion-panel" data-open={isOpen ? 'true' : 'false'}>
              <div className="fo-accordion-inner">
                <p className="px-6 pb-5 text-sm leading-relaxed text-muted">{item.a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
