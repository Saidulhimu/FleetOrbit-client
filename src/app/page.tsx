import Link from 'next/link';
import { ArrowRight, CheckCircle2, MapPin, ShieldCheck, Truck, Waypoints } from 'lucide-react';
import { PublicFooter, PublicHeader } from '@/components/layout/public-shell';

const steps = [
  { num: '01', title: 'Book Shipment', body: 'Enter pickup, drop-off, package weight (kg), and dimensions for an instant BDT quote.' },
  { num: '02', title: 'Dispatch & Verify', body: 'Dispatchers validate vehicle capacity, licence validity, and maintenance locks atomically.' },
  { num: '03', title: 'Track Progress', body: 'Follow milestone history and privacy-safe last-mile tracking with honest GPS labels.' },
  { num: '04', title: 'Verified Delivery', body: '6-digit OTP plus photo or signature proof unlocks your invoice and e-POD receipt.' },
];

const pillars = [
  {
    icon: Truck,
    title: 'Capacity-Aware Dispatch',
    body: 'Integer gram & millilitre checks inside PostgreSQL transactions reject any 1g or 1ml overflow.',
  },
  {
    icon: ShieldCheck,
    title: 'Zero Double-Booking',
    body: 'Partial unique database indexes guarantee one active trip per vehicle, driver, and shipment.',
  },
  {
    icon: Waypoints,
    title: 'Audited State Machines',
    body: 'Immutable status history tracks every shipment, trip, maintenance release, and payment event.',
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-canvas text-ink">
      <PublicHeader />

      <main>
        <section className="bg-orbit-navy text-white">
          <div className="mx-auto max-w-6xl px-6 py-20 lg:py-24">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-orbit-accent">
              Fleet &amp; Delivery Operations Platform
            </p>
            <h1 className="mt-4 max-w-3xl font-display text-4xl font-bold tracking-tight sm:text-5xl">
              Every load, in its right orbit.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Centralized booking, capacity-safe dispatch, maintenance locking, and OTP-verified
              proof of delivery built for single-company logistics teams across Bangladesh.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-md bg-signal-orange px-6 py-3 text-sm font-semibold text-white hover:bg-signal-orange-hover"
              >
                Book Shipment
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/track"
                className="inline-flex items-center gap-2 rounded-md border border-white/25 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10"
              >
                <MapPin className="h-4 w-4" />
                Track Shipment
              </Link>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-6 py-16">
          <h2 className="font-display text-2xl font-bold text-orbit-navy">How Fleet Orbit works</h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step) => (
              <div key={step.num} className="rounded-lg border border-border-subtle bg-surface p-6">
                <span className="font-mono text-xs font-bold text-signal-orange">{step.num}</span>
                <h3 className="mt-2 font-display text-lg font-semibold text-orbit-navy">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{step.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="border-y border-border-subtle bg-surface py-16">
          <div className="mx-auto max-w-6xl px-6">
            <h2 className="font-display text-2xl font-bold text-orbit-navy">Operational trust by design</h2>
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {pillars.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <article key={pillar.title} className="rounded-lg border border-border-subtle bg-canvas p-6">
                    <div className="inline-flex h-10 w-10 items-center justify-center rounded-md bg-orbit-navy text-white">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h3 className="mt-4 font-display text-lg font-semibold text-orbit-navy">{pillar.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">{pillar.body}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-6 py-16">
          <div className="rounded-xl bg-orbit-navy p-8 text-white sm:p-10">
            <div className="flex flex-wrap items-center justify-between gap-6">
              <div>
                <h2 className="font-display text-2xl font-bold">Transparent BDT pricing &amp; verified e-POD</h2>
                <ul className="mt-3 space-y-1.5 text-sm text-slate-300">
                  <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-orbit-accent" /> Server-calculated quotes stored as immutable snapshots</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-orbit-accent" /> Standard and Express service tiers in BDT (paisa precision)</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-orbit-accent" /> Separate SSLCommerz online payment and COD settlement states</li>
                </ul>
              </div>
              <Link
                href="/pricing"
                className="rounded-md bg-signal-orange px-5 py-2.5 text-sm font-semibold text-white hover:bg-signal-orange-hover"
              >
                View Pricing Policy
              </Link>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
