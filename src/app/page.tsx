import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Database,
  Kanban,
  KeyRound,
  Lock,
  Package,
  Shield,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Truck,
  Users,
  Waypoints,
  Wrench,
  XCircle,
} from 'lucide-react';
import { PublicFooter, PublicHeader } from '@/components/layout/public-shell';
import { HeroCarousel } from '@/components/home/hero-carousel';
import { FaqAccordion, OrbitRingPreview } from '@/components/home/interactive-sections';

const capabilityHighlights = [
  { icon: Database, label: 'Integer Precision', value: 'g · ml · paisa' },
  { icon: Lock, label: 'Concurrency Safety', value: 'FOR UPDATE + Unique Indexes' },
  { icon: Users, label: 'Role Workspaces', value: '5 Scoped Portals' },
  { icon: KeyRound, label: 'Delivery Proof', value: '6-Digit OTP + Evidence' },
];

const steps = [
  {
    num: '01',
    title: 'Book & Quote',
    body: 'Customers submit pickup/drop-off points, weight (kg), and volume (L) to receive a server-calculated BDT quote snapshot.',
    icon: Package,
  },
  {
    num: '02',
    title: 'Dispatch & Lock',
    body: 'Dispatchers validate payload, cargo volume, licence expiry, and maintenance locks atomically inside the 3-column board.',
    icon: Kanban,
  },
  {
    num: '03',
    title: 'Track & Execute',
    body: 'Drivers advance trip milestones on mobile with honest GPS vs SIMULATED source labels and privacy-gated customer tracking.',
    icon: Waypoints,
  },
  {
    num: '04',
    title: 'Verify & Settle',
    body: '6-digit hashed OTP plus photo or signature proof confirms delivery, unlocking immutable invoices and payment settlement.',
    icon: ClipboardCheck,
  },
];

const roleCards = [
  {
    role: 'Admin',
    icon: Shield,
    accent: 'text-signal-orange',
    summary: 'System ownership, staff invitations, BDT rate configuration, refunds, audit logs, and verified revenue reporting.',
  },
  {
    role: 'Dispatcher',
    icon: Kanban,
    accent: 'text-teal-700',
    summary: '3-column command center for unassigned queues, capacity checking, atomic trip assignments, live map, and exceptions.',
  },
  {
    role: 'Fleet Manager',
    icon: Wrench,
    accent: 'text-amber-700',
    summary: 'Vehicle registry, legal document expiry tracking, driver licence rules, and inspection-gated maintenance releases.',
  },
  {
    role: 'Driver',
    icon: Smartphone,
    accent: 'text-emerald-700',
    summary: 'Mobile-first trip acceptance, ordered stops, foreground GPS sharing, OTP/e-POD capture, and breakdown reporting.',
  },
  {
    role: 'Customer',
    icon: Package,
    accent: 'text-orbit-navy',
    summary: 'Guided booking wizard, instant server quote, COD or SSLCommerz tracking, privacy-safe last-mile map, and invoices.',
  },
];

const comparisonRows = [
  { area: 'Vehicle Overloading', manual: 'Guessed in spreadsheets or phone calls', orbit: 'Blocked in PostgreSQL transaction (1g/1ml exact)' },
  { area: 'Double-Booking', manual: 'Same driver/truck assigned twice accidentally', orbit: 'Partial unique DB indexes prevent collisions' },
  { area: 'Delivery Disputes', manual: 'Verbal confirmation with zero proof', orbit: 'Hashed 6-digit OTP + photo/signature evidence' },
  { area: 'Maintenance Safety', manual: 'Unsafe vehicle dispatched by mistake', orbit: 'IN_MAINTENANCE lock until inspection release' },
  { area: 'Payment Verification', manual: 'Browser redirect trusted blindly', orbit: 'Cookie-less idempotent server-to-server IPN' },
  { area: 'Customer Privacy', manual: 'Full route/phone shared in group chats', orbit: 'Public tracking hides PII; last-mile GPS gate' },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-canvas text-ink">
      <PublicHeader />

      <main>
        {/* Full-bleed Hero Image Carousel */}
        <HeroCarousel />

        {/* Architectural Capabilities Strip */}
        <section className="border-b border-border-subtle bg-surface">
          <div className="mx-auto grid max-w-7xl divide-y divide-border-subtle px-4 sm:grid-cols-2 sm:divide-y-0 sm:px-6 lg:grid-cols-4 lg:divide-x">
            {capabilityHighlights.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="flex items-center gap-3.5 py-5 lg:px-6 lg:first:pl-0">
                  <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-orbit-navy/5 text-orbit-navy">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-wider text-muted">{item.label}</p>
                    <p className="font-mono text-xs font-bold text-orbit-navy">{item.value}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* How It Works */}
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-signal-orange">
              End-to-End Lifecycle
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-orbit-navy">
              How Fleet Orbit runs every shipment
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
              Connected operational state machines keep customer bookings, dispatch planning, fleet
              readiness, and payment ledgers strictly in sync.
            </p>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.num}
                  className="group rounded-xl border border-border-subtle bg-surface p-6 transition-all hover:-translate-y-0.5 hover:border-orbit-navy/30 hover:shadow-md"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-signal-orange">STEP {step.num}</span>
                    <Icon className="h-5 w-5 text-orbit-navy/70 transition-colors group-hover:text-signal-orange" />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-semibold text-orbit-navy">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{step.body}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Interactive Orbit Ring Showcase */}
        <section className="border-y border-border-subtle bg-slate-100/70 py-20">
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-5">
              <p className="font-mono text-xs font-semibold uppercase tracking-widest text-signal-orange">
                Signature Control-Room Widget
              </p>
              <h2 className="font-display text-3xl font-bold tracking-tight text-orbit-navy">
                Stop overloading before the engine starts.
              </h2>
              <p className="text-sm leading-relaxed text-muted sm:text-base">
                The <strong>OrbitRing</strong> pairs payload weight (outer ring) and cargo volume
                (inner ring) at a glance. Drag the sliders to preview how our backend responds when
                either threshold exceeds 100%.
              </p>
              <ul className="space-y-2 pt-2 text-sm text-ink">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-status-success" />
                  Emerald below 80% · Amber 80–100% · Crimson above 100%
                </li>
                <li className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-teal-700" />
                  UI gauge is advisory — backend always returns <code>422</code> on overflow
                </li>
              </ul>
            </div>
            <div className="lg:col-span-7">
              <OrbitRingPreview />
            </div>
          </div>
        </section>

        {/* 5 Role-Scoped Workspaces */}
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-semibold uppercase tracking-widest text-signal-orange">
                Role-Based Architecture
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-orbit-navy">
                One platform, five purpose-built workspaces
              </h2>
            </div>
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-signal-orange hover:underline"
            >
              Sign in to explore
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {roleCards.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.role}
                  className="flex flex-col rounded-xl border border-border-subtle bg-surface p-5 transition-shadow hover:shadow-md"
                >
                  <div className={`inline-flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 ${item.accent}`}>
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 font-display text-base font-bold text-orbit-navy">{item.role}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-muted">{item.summary}</p>
                </article>
              );
            })}
          </div>
        </section>

        {/* Comparison Table: Spreadsheets vs Fleet Orbit */}
        <section className="border-y border-border-subtle bg-surface py-20">
          <div className="mx-auto max-w-5xl px-4 sm:px-6">
            <div className="text-center">
              <p className="font-mono text-xs font-semibold uppercase tracking-widest text-signal-orange">
                Operational Impact
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-orbit-navy">
                Why teams move beyond spreadsheets
              </h2>
            </div>

            <div className="mt-10 overflow-x-auto rounded-xl border border-border-subtle">
              <table className="w-full text-left text-sm">
                <thead className="bg-orbit-navy text-xs uppercase tracking-wider text-white">
                  <tr>
                    <th className="px-5 py-3.5">Operation</th>
                    <th className="px-5 py-3.5">Manual Coordination</th>
                    <th className="px-5 py-3.5">Fleet Orbit Control Room</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle bg-surface">
                  {comparisonRows.map((row) => (
                    <tr key={row.area} className="hover:bg-slate-50">
                      <td className="px-5 py-3.5 font-semibold text-orbit-navy">{row.area}</td>
                      <td className="px-5 py-3.5 text-muted">
                        <span className="inline-flex items-center gap-1.5">
                          <XCircle className="h-4 w-4 shrink-0 text-status-danger/80" />
                          {row.manual}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 font-medium text-ink">
                        <span className="inline-flex items-center gap-1.5">
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-status-success" />
                          {row.orbit}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* OrbitAI Highlight Banner */}
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
          <div className="relative overflow-hidden rounded-2xl bg-orbit-navy px-6 py-12 text-white sm:px-12">
            <div className="relative z-10 grid items-center gap-8 lg:grid-cols-3">
              <div className="lg:col-span-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 font-mono text-xs text-orbit-accent">
                  <Sparkles className="h-3.5 w-3.5" />
                  OrbitAI Assistant · Human-in-the-Loop
                </span>
                <h2 className="mt-4 font-display text-3xl font-bold">
                  AI recommendations that never bypass your rules.
                </h2>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
                  OrbitAI reads strictly role-scoped operational context and prepares deterministic
                  load proposals powered by Gemini. Every mutation still requires explicit human
                  confirmation and full transactional validation.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 lg:justify-end">
                <Link
                  href="/register"
                  className="inline-flex items-center gap-2 rounded-md bg-signal-orange px-6 py-3 text-sm font-semibold text-white hover:bg-signal-orange-hover"
                >
                  Create Customer Account
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/pricing"
                  className="inline-flex items-center gap-2 rounded-md border border-white/25 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10"
                >
                  View BDT Pricing
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="mx-auto max-w-4xl px-4 pb-20 sm:px-6">
          <div className="mb-8 text-center">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-signal-orange">
              Frequently Asked Questions
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-orbit-navy">
              Clear answers before you ship
            </h2>
          </div>
          <FaqAccordion />
        </section>

        {/* Bottom CTA */}
        <section className="border-t border-border-subtle bg-surface py-16">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-6 px-4 sm:px-6">
            <div>
              <h2 className="font-display text-2xl font-bold text-orbit-navy">
                Ready to move cargo with complete accountability?
              </h2>
              <p className="mt-1 text-sm text-muted">
                Start booking in BDT or track an existing shipment with your opaque tracking code.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/track"
                className="inline-flex items-center gap-2 rounded-md border border-border-subtle bg-canvas px-5 py-2.5 text-sm font-semibold text-orbit-navy hover:bg-slate-200"
              >
                <Truck className="h-4 w-4" />
                Track Shipment
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-md bg-signal-orange px-5 py-2.5 text-sm font-semibold text-white hover:bg-signal-orange-hover"
              >
                Book Now
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
