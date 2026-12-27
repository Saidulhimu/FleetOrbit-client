import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileCheck2,
  Headphones,
  MapPin,
  Package,
  Quote,
  ShieldCheck,
  Star,
  Truck,
  Wallet,
  Waypoints,
} from 'lucide-react';
import { PublicFooter, PublicHeader } from '@/components/layout/public-shell';
import { HeroCarousel } from '@/components/home/hero-carousel';
import {
  ControlRoomWidget,
  FaqAccordion,
  ServiceMarquee,
} from '@/components/home/interactive-sections';

const WHY_ITEMS = [
  {
    icon: ShieldCheck,
    title: 'Zero Overloading Risk',
    body: 'Every consignment is matched to a vehicle with verified weight and space headroom so goods arrive intact.',
  },
  {
    icon: Clock,
    title: 'Predictable Turnarounds',
    body: 'Fixed departure schedules and dedicated express lanes keep your supply chain moving on time, every week.',
  },
  {
    icon: Wallet,
    title: 'Locked BDT Pricing',
    body: 'Know the full cost upfront before you book — no unexpected fuel add-ons, hidden handling fees, or billing surprises.',
  },
  {
    icon: ClipboardCheck,
    title: 'Verified Delivery Proof',
    body: 'One-time passcode handover paired with digital photo or signature proof closes every shipment with certainty.',
  },
  {
    icon: MapPin,
    title: 'Nationwide Reach',
    body: 'Connected regional hubs link Dhaka, Chattogram, Sylhet, and all 64 districts under one accountable network.',
  },
  {
    icon: Headphones,
    title: 'Dedicated Operations Desk',
    body: 'Real logistics coordinators monitor every active route and step in quickly whenever schedules shift.',
  },
];

const LIFECYCLE_STEPS = [
  {
    num: '01',
    title: 'Book & Lock Rate',
    body: 'Enter pickup, destination, and cargo size to receive an instant, locked quote in BDT.',
    icon: Package,
  },
  {
    num: '02',
    title: 'Smart Dispatch',
    body: 'Our coordinators assign a safety-checked vehicle and licensed driver matched to your load.',
    icon: Truck,
  },
  {
    num: '03',
    title: 'Live Transit Updates',
    body: 'Follow clear shipment milestones from pickup to regional transit right inside your account.',
    icon: Waypoints,
  },
  {
    num: '04',
    title: 'Verified Handover',
    body: 'Recipient confirms delivery with a secure passcode and digital proof of receipt.',
    icon: ShieldCheck,
  },
  {
    num: '05',
    title: 'Invoice & Settlement',
    body: 'Download itemized digital invoices and track online or Cash on Delivery settlements effortlessly.',
    icon: FileCheck2,
  },
];

const HUBS = [
  { city: 'Dhaka Central', role: 'National HQ & Primary Hub', routes: '18 Daily Departures', active: true },
  { city: 'Chattogram Port', role: 'Commercial & Port Corridor', routes: '12 Daily Departures', active: true },
  { city: 'Sylhet', role: 'Northeast Distribution Hub', routes: '6 Daily Departures', active: true },
  { city: 'Rajshahi', role: 'Northwest Freight Station', routes: '6 Daily Departures', active: true },
  { city: 'Khulna', role: 'Southwest Logistics Center', routes: '5 Daily Departures', active: true },
  { city: 'Rangpur', role: 'Northern Regional Depot', routes: '4 Daily Departures', active: true },
  { city: 'Barishal', role: 'Southern River-Belt Link', routes: '4 Daily Departures', active: true },
  { city: 'Mymensingh', role: 'Central-North Cross-Dock', routes: '5 Daily Departures', active: true },
];

const INDUSTRIES = [
  'RMG & Apparel',
  'FMCG & Retail',
  'Pharmaceuticals',
  'Electronics & Appliances',
  'Industrial Hardware',
  'E-Commerce Fulfillment',
];

const TESTIMONIALS = [
  {
    quote:
      'Switching our Dhaka-to-Chattogram factory dispatches to Fleet Orbit cut delayed deliveries dramatically. We finally know exact costs before every truck leaves the gate.',
    name: 'Kamrul Islam',
    role: 'Supply Chain Head, Meghna Knitwear',
    location: 'Gazipur',
  },
  {
    quote:
      'Verified OTP handover with digital receipts completely eliminated delivery disputes with our regional distributors. Our finance team reconciles invoices in half the time.',
    name: 'Nusrat Jahan',
    role: 'Operations Manager, Delta Consumer Goods',
    location: 'Dhaka',
  },
  {
    quote:
      'Their express vans and responsive dispatch desk have become essential whenever urgent medical supplies need to reach Sylhet or Khulna overnight.',
    name: 'Dr. Tanvir Ahmed',
    role: 'Logistics Director, Beacon Care Pharma',
    location: 'Chattogram',
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-canvas text-ink">
      <PublicHeader />

      <main>
        {/* 1. Hero Banner Carousel */}
        <HeroCarousel />

        {/* 2. Services Marquee */}
        <ServiceMarquee />

        {/* 3. Our Company (Image-based Split Section) */}
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="relative lg:col-span-6">
              <div className="relative aspect-[16/11] overflow-hidden rounded-2xl border border-border-subtle shadow-xl">
                <Image
                  src="/images/our-company.webp"
                  alt="Fleet Orbit regional logistics hub with white and navy trucks at golden hour"
                  fill
                  loading="lazy"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
              <div className="absolute -right-3 -bottom-5 rounded-xl border border-border-subtle bg-surface px-5 py-4 shadow-lg sm:right-6">
                <p className="font-display text-3xl font-bold text-orbit-navy">98.6%</p>
                <p className="text-xs font-medium text-muted">On-time delivery across core hubs</p>
              </div>
            </div>

            <div className="space-y-6 lg:col-span-6">
              <p className="text-xs font-semibold uppercase tracking-widest text-electric-blue">
                Our Company
              </p>
              <h2 className="font-display text-3xl font-bold leading-tight tracking-tight text-orbit-navy sm:text-4xl">
                Modern logistics built on reliability, safety, and transparent pricing.
              </h2>
              <p className="text-sm leading-relaxed text-muted sm:text-base">
                Fleet Orbit operates a dedicated fleet and coordinated hub network across
                Bangladesh. We help manufacturers, retailers, and growing businesses replace
                uncertain phone-based shipping with predictable schedules, careful cargo handling,
                and clear accountability from pickup to delivery.
              </p>

              <div className="grid grid-cols-2 gap-4 pt-2 sm:grid-cols-3">
                <div className="rounded-xl border border-border-subtle bg-surface p-4">
                  <p className="font-display text-2xl font-bold text-orbit-navy">8 Hubs</p>
                  <p className="mt-0.5 text-xs text-muted">Major Divisions</p>
                </div>
                <div className="rounded-xl border border-border-subtle bg-surface p-4">
                  <p className="font-display text-2xl font-bold text-orbit-navy">64</p>
                  <p className="mt-0.5 text-xs text-muted">Districts Covered</p>
                </div>
                <div className="col-span-2 rounded-xl border border-border-subtle bg-surface p-4 sm:col-span-1">
                  <p className="font-display text-2xl font-bold text-emerald-text">100%</p>
                  <p className="mt-0.5 text-xs text-muted">Verified Handover</p>
                </div>
              </div>

              <div className="pt-2">
                <Link
                  href="/about"
                  className="inline-flex items-center gap-2 rounded-lg bg-orbit-navy px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-orbit-navy-soft"
                >
                  Learn More About Us
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Why Fleet Orbit */}
        <section className="border-y border-border-subtle bg-surface py-20 lg:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-semibold uppercase tracking-widest text-electric-blue">
                Why Fleet Orbit
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-orbit-navy sm:text-4xl">
                Built to take the guesswork out of commercial delivery
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
                Every detail of our operation is designed to protect your cargo, your schedule, and
                your bottom line.
              </p>
            </div>

            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {WHY_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <article
                    key={item.title}
                    className="group rounded-2xl border border-border-subtle bg-canvas/60 p-7 transition-all hover:-translate-y-0.5 hover:border-electric-blue/30 hover:bg-surface hover:shadow-lg"
                  >
                    <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-orbit-navy text-white transition-colors group-hover:bg-electric-blue">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h3 className="mt-5 font-display text-lg font-bold text-orbit-navy">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">{item.body}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* 5. End-to-End Lifecycle */}
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-widest text-electric-blue">
                End-to-End Lifecycle
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-orbit-navy sm:text-4xl">
                How every shipment moves with us
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
                Five clear, accountable stages from the moment you request a quote to final proof of
                delivery.
              </p>
            </div>
            <Link
              href="/services"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-electric-blue hover:underline"
            >
              Explore all services
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {LIFECYCLE_STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.num}
                  className="relative flex flex-col rounded-2xl border border-border-subtle bg-surface p-6 transition-all hover:border-orbit-navy/25 hover:shadow-md"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-signal-orange">
                      STEP {step.num}
                    </span>
                    <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-orbit-navy">
                      <Icon className="h-4 w-4" />
                    </div>
                  </div>
                  <h3 className="mt-5 font-display text-base font-bold text-orbit-navy">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-muted">{step.body}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* 6. Client Footprint */}
        <section className="border-y border-border-subtle bg-surface py-20 lg:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-start gap-12 lg:grid-cols-12">
              <div className="space-y-5 lg:col-span-5">
                <p className="text-xs font-semibold uppercase tracking-widest text-electric-blue">
                  Client Footprint
                </p>
                <h2 className="font-display text-3xl font-bold tracking-tight text-orbit-navy sm:text-4xl">
                  Connecting key industrial and commercial corridors across Bangladesh
                </h2>
                <p className="text-sm leading-relaxed text-muted sm:text-base">
                  Whether you are moving factory pallets out of Gazipur, port cargo from
                  Chattogram, or daily retail stock across divisions, our network stays on rhythm.
                </p>

                <div className="pt-2">
                  <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">
                    Industries We Serve
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {INDUSTRIES.map((industry) => (
                      <span
                        key={industry}
                        className="inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-canvas px-3.5 py-1.5 text-xs font-medium text-orbit-navy"
                      >
                        <Building2 className="h-3 w-3 text-electric-blue" />
                        {industry}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid gap-3.5 sm:grid-cols-2 lg:col-span-7">
                {HUBS.map((hub) => (
                  <div
                    key={hub.city}
                    className="flex items-start justify-between gap-3 rounded-xl border border-border-subtle bg-canvas/70 p-4 transition-colors hover:border-electric-blue/30 hover:bg-surface"
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-text">
                        <MapPin className="h-4 w-4" />
                      </div>
                      <div>
                        <h3 className="font-display text-sm font-bold text-orbit-navy">{hub.city}</h3>
                        <p className="text-xs text-muted">{hub.role}</p>
                        <p className="mt-1.5 font-mono text-[11px] font-semibold text-electric-blue">
                          {hub.routes}
                        </p>
                      </div>
                    </div>
                    {hub.active && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-text">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-live" />
                        Active
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 7. Signature Control-Room Widget */}
        <section className="fo-bg-grid-light bg-orbit-navy py-20 text-white lg:py-24">
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
            <div className="space-y-5 lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-widest text-emerald-live">
                Signature Control-Room Widget
              </p>
              <h2 className="font-display text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
                Precision load balancing before every departure.
              </h2>
              <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
                Every vehicle in our fleet is checked for both weight and cargo space before a trip
                begins. Try the interactive load meter to see how we protect your shipment from
                overloading and delays.
              </p>
              <ul className="space-y-2.5 pt-2 text-sm text-slate-200">
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-live" />
                  Green below 80% · Amber near full · Red stops unsafe loading
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-live" />
                  Reduces transit damage and keeps delivery windows reliable
                </li>
              </ul>
            </div>

            <div className="lg:col-span-7">
              <ControlRoomWidget />
            </div>
          </div>
        </section>

        {/* 8. Customer Reviews */}
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-electric-blue">
              Customer Reviews
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-orbit-navy sm:text-4xl">
              Trusted by operations teams across industries
            </h2>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <article
                key={t.name}
                className="flex flex-col justify-between rounded-2xl border border-border-subtle bg-surface p-7 shadow-sm transition-shadow hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex gap-0.5 text-amber-500" aria-label="5 out of 5 stars">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-current" />
                      ))}
                    </div>
                    <Quote className="h-6 w-6 text-slate-200" />
                  </div>
                  <p className="mt-5 text-sm leading-relaxed text-ink">“{t.quote}”</p>
                </div>

                <div className="mt-6 border-t border-border-subtle pt-4">
                  <p className="font-display text-sm font-bold text-orbit-navy">{t.name}</p>
                  <p className="text-xs text-muted">
                    {t.role} · {t.location}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* 9. FAQ */}
        <section className="border-t border-border-subtle bg-surface py-20">
          <div className="mx-auto max-w-4xl px-4 sm:px-6">
            <div className="mb-10 text-center">
              <p className="text-xs font-semibold uppercase tracking-widest text-electric-blue">
                Frequently Asked Questions
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold text-orbit-navy">
                Clear answers before you ship
              </h2>
            </div>
            <FaqAccordion />
          </div>
        </section>

        {/* 10. Bottom CTA */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl bg-orbit-navy px-6 py-14 text-white shadow-xl sm:px-12 lg:flex lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-widest text-emerald-live">
                Ready When You Are
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold sm:text-4xl">
                Move your next shipment with total confidence.
              </h2>
              <p className="mt-3 text-sm text-slate-300 sm:text-base">
                Create a free customer account to calculate instant BDT rates and schedule your
                first pickup today.
              </p>
            </div>
            <div className="mt-8 flex flex-wrap gap-3 lg:mt-0">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-lg bg-electric-blue px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-electric-blue-hover"
              >
                Book Shipment
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/20"
              >
                Talk to Operations
              </Link>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
