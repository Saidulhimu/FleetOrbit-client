import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  CreditCard,
  FileCheck2,
  Headphones,
  Lock,
  MapPin,
  Package,
  Quote,
  Receipt,
  ShieldCheck,
  Star,
  Truck,
  Wallet,
  Waypoints,
  Warehouse,
  Zap,
} from 'lucide-react';
import { PublicFooter, PublicHeader } from '@/components/layout/public-shell';
import { HeroCarousel } from '@/components/home/hero-carousel';
import {
  BangladeshCorridorExplorer,
  ControlRoomWidget,
  FaqAccordion,
  IndustriesShowcase,
  ServiceMarquee,
} from '@/components/home/interactive-sections';
import { AnimatedCounter, RevealOnScroll } from '@/components/ui/motion';

const TRUST_METRICS = [
  { value: 64, decimals: 0, suffix: '', label: 'Districts Covered Nationwide' },
  { value: 8, decimals: 0, suffix: ' Hubs', label: 'Major Division Depots' },
  { value: 98.6, decimals: 1, suffix: '%', label: 'On-Time Delivery Rate' },
  { value: 100, decimals: 0, suffix: '%', label: 'OTP-Verified Handovers' },
];

const CORE_SOLUTIONS = [
  {
    title: 'Standard Freight',
    href: '/services#standard',
    image: '/images/service-standard.webp',
    alt: 'Fleet Orbit standard box trucks crossing a river bridge',
    tag: 'Most Popular',
    desc: 'Scheduled commercial cargo transport across all 64 districts with locked BDT pricing.',
    icon: Truck,
  },
  {
    title: 'Express Priority',
    href: '/services#express',
    image: '/images/service-express.webp',
    alt: 'Fleet Orbit express delivery van on an elevated highway',
    tag: 'Same-Day Metro',
    desc: 'Fast-lane vans for urgent medical, retail, and time-critical business consignments.',
    icon: Zap,
  },
  {
    title: 'Port & Linehaul',
    href: '/services#linehaul',
    image: '/images/service-linehaul.webp',
    alt: 'Fleet Orbit cab-over cargo trucks lined up at a port terminal',
    tag: 'Bulk & Contract',
    desc: 'High-capacity cab-over trucking connecting Chattogram Port, factories, and regional hubs.',
    icon: Waypoints,
  },
  {
    title: 'Hub & Warehousing',
    href: '/services#warehousing',
    image: '/images/service-warehouse.webp',
    alt: 'Fleet Orbit warehouse specialists scanning pallets',
    tag: 'Cross-Docking',
    desc: 'Organized staging, sorting, and rapid consolidation to eliminate holding bottlenecks.',
    icon: Warehouse,
  },
];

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

        {/* 2. Animated Key Metrics Strip */}
        <section className="border-b border-border-subtle bg-surface">
          <div className="mx-auto grid max-w-7xl grid-cols-2 divide-y divide-border-subtle px-4 sm:px-6 lg:grid-cols-4 lg:divide-x lg:divide-y-0 lg:px-8">
            {TRUST_METRICS.map((metric) => (
              <div key={metric.label} className="px-4 py-7 text-center">
                <p className="font-display text-3xl font-bold text-orbit-navy sm:text-4xl">
                  <AnimatedCounter
                    target={metric.value}
                    decimals={metric.decimals}
                    suffix={metric.suffix}
                  />
                </p>
                <p className="mt-1 text-xs font-medium text-muted sm:text-sm">{metric.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 3. Services Marquee */}
        <ServiceMarquee />

        {/* 4. Core Solutions Grid */}
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
          <RevealOnScroll className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-widest text-electric-blue">
                Core Logistics Solutions
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-orbit-navy sm:text-4xl">
                Every transport service your business needs under one roof
              </h2>
            </div>
            <Link
              href="/services"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-electric-blue hover:underline"
            >
              Compare all services
              <ArrowRight className="h-4 w-4" />
            </Link>
          </RevealOnScroll>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {CORE_SOLUTIONS.map((sol, idx) => {
              const Icon = sol.icon;
              return (
                <RevealOnScroll key={sol.title} delayMs={idx * 70}>
                  <Link
                    href={sol.href}
                    className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border-subtle bg-surface shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-electric-blue/35 hover:shadow-xl"
                  >
                    <div className="relative aspect-[16/10] overflow-hidden bg-orbit-navy">
                      <Image
                        src={sol.image}
                        alt={sol.alt}
                        fill
                        loading="lazy"
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <span className="absolute top-3 left-3 rounded-full bg-orbit-navy/85 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-emerald-live backdrop-blur-sm">
                        {sol.tag}
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col justify-between p-5">
                      <div>
                        <div className="flex items-center gap-2 text-orbit-navy">
                          <Icon className="h-4 w-4 text-electric-blue" />
                          <h3 className="font-display text-base font-bold">{sol.title}</h3>
                        </div>
                        <p className="mt-2 text-xs leading-relaxed text-muted">{sol.desc}</p>
                      </div>
                      <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-electric-blue group-hover:gap-2 transition-all">
                        Learn more <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </Link>
                </RevealOnScroll>
              );
            })}
          </div>
        </section>

        {/* 5. Our Company (Bangladeshi Hub Split Section) */}
        <section className="border-y border-border-subtle bg-surface py-20 lg:py-24">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8">
            <RevealOnScroll className="relative lg:col-span-6">
              <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-border-subtle shadow-xl">
                <Image
                  src="/images/our-company.webp"
                  alt="Fleet Orbit Bangladeshi fleet manager inspecting cargo trucks at Dhaka hub"
                  fill
                  loading="lazy"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
              <div className="fo-float absolute -right-2 -bottom-5 rounded-xl border border-border-subtle bg-surface px-5 py-4 shadow-xl sm:right-6">
                <p className="font-display text-3xl font-bold text-orbit-navy">98.6%</p>
                <p className="text-xs font-medium text-muted">On-time delivery across core hubs</p>
              </div>
            </RevealOnScroll>

            <RevealOnScroll delayMs={90} className="space-y-6 lg:col-span-6">
              <p className="text-xs font-semibold uppercase tracking-widest text-electric-blue">
                Our Company
              </p>
              <h2 className="font-display text-3xl font-bold leading-tight tracking-tight text-orbit-navy sm:text-4xl">
                Modern Bangladeshi logistics built on reliability, safety, and transparent pricing.
              </h2>
              <p className="text-sm leading-relaxed text-muted sm:text-base">
                Fleet Orbit operates a dedicated fleet and coordinated hub network across
                Bangladesh. We help manufacturers, retailers, and growing businesses replace
                uncertain phone-based shipping with predictable schedules, careful cargo handling,
                and clear accountability from pickup to delivery.
              </p>

              <div className="flex flex-wrap gap-2 pt-1">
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

              <div className="pt-2 flex flex-wrap gap-3">
                <Link
                  href="/about"
                  className="inline-flex items-center gap-2 rounded-lg bg-orbit-navy px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-orbit-navy-soft"
                >
                  Learn More About Us
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 rounded-lg border border-border-subtle bg-surface px-5 py-3 text-sm font-semibold text-orbit-navy transition-colors hover:bg-slate-100"
                >
                  Speak With Dhaka Desk
                </Link>
              </div>
            </RevealOnScroll>
          </div>
        </section>

        {/* 6. Why Fleet Orbit */}
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
          <RevealOnScroll className="mx-auto max-w-2xl text-center">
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
          </RevealOnScroll>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {WHY_ITEMS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <RevealOnScroll key={item.title} delayMs={(idx % 3) * 70}>
                  <article className="group h-full rounded-2xl border border-border-subtle bg-surface p-7 transition-all duration-300 hover:-translate-y-1 hover:border-electric-blue/35 hover:shadow-lg">
                    <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-orbit-navy text-white transition-colors group-hover:bg-electric-blue">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h3 className="mt-5 font-display text-lg font-bold text-orbit-navy">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">{item.body}</p>
                  </article>
                </RevealOnScroll>
              );
            })}
          </div>
        </section>

        {/* 7. Interactive Bangladesh Hub & Corridor Network */}
        <section className="border-y border-border-subtle bg-surface py-20 lg:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <RevealOnScroll className="mb-12 max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-widest text-electric-blue">
                Nationwide Corridor Network
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-orbit-navy sm:text-4xl">
                Interactive hub map connecting all 8 divisions of Bangladesh
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
                Select any regional hub below to inspect daily departure frequency, corridor links,
                and standard transit expectations.
              </p>
            </RevealOnScroll>

            <RevealOnScroll delayMs={80}>
              <BangladeshCorridorExplorer />
            </RevealOnScroll>
          </div>
        </section>

        {/* 8. End-to-End Lifecycle */}
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
          <RevealOnScroll className="flex flex-wrap items-end justify-between gap-4">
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
              href="/pricing"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-electric-blue hover:underline"
            >
              Calculate an estimate
              <ArrowRight className="h-4 w-4" />
            </Link>
          </RevealOnScroll>

          <div className="relative mt-12">
            {/* Subtle dashed connector line on desktop */}
            <svg
              className="pointer-events-none absolute top-11 right-8 left-8 hidden h-2 w-[calc(100%-4rem)] lg:block"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <line
                x1="0"
                y1="4"
                x2="100%"
                y2="4"
                stroke="#cbd5e1"
                strokeWidth="2"
                className="fo-route-dash"
              />
            </svg>

            <div className="relative grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
              {LIFECYCLE_STEPS.map((step, idx) => {
                const Icon = step.icon;
                return (
                  <RevealOnScroll key={step.num} delayMs={idx * 75}>
                    <div className="flex h-full flex-col rounded-2xl border border-border-subtle bg-surface p-6 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-orbit-navy/25 hover:shadow-md">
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
                  </RevealOnScroll>
                );
              })}
            </div>
          </div>
        </section>

        {/* 9. Industries We Serve Showcase */}
        <section className="border-y border-border-subtle bg-surface py-20 lg:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <RevealOnScroll className="mx-auto mb-10 max-w-2xl text-center">
              <p className="text-xs font-semibold uppercase tracking-widest text-electric-blue">
                Industries We Serve
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-orbit-navy sm:text-4xl">
                Tailored freight solutions for Bangladesh’s core sectors
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
                From garment export cartons and urgent medicines to daily e-commerce parcels, see
                how Fleet Orbit supports your industry reliably.
              </p>
            </RevealOnScroll>

            <RevealOnScroll delayMs={80}>
              <IndustriesShowcase />
            </RevealOnScroll>
          </div>
        </section>

        {/* 10. Signature Control-Room Widget */}
        <section className="fo-bg-grid-light bg-orbit-navy py-20 text-white lg:py-24">
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
            <RevealOnScroll className="space-y-5 lg:col-span-5">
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
            </RevealOnScroll>

            <RevealOnScroll delayMs={100} className="lg:col-span-7">
              <ControlRoomWidget />
            </RevealOnScroll>
          </div>
        </section>

        {/* 11. BDT Payments, COD & Verification Trust Band */}
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <RevealOnScroll className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-electric-blue">
              Transparent Billing &amp; Security
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-orbit-navy sm:text-4xl">
              Built for how Bangladeshi businesses pay &amp; reconcile
            </h2>
          </RevealOnScroll>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: CreditCard,
                title: 'SSLCommerz Online',
                body: 'Verified server-to-server online checkout in Bangladeshi Taka with idempotent records.',
              },
              {
                icon: Wallet,
                title: 'Cash on Delivery (COD)',
                body: 'Clear COD_DUE → Collected → Settled lifecycle so accounts never go out of sync.',
              },
              {
                icon: Lock,
                title: 'Locked Rate Snapshot',
                body: 'Every confirmed shipment locks its exact tariff breakdown at booking time.',
              },
              {
                icon: Receipt,
                title: 'Instant Digital Invoices',
                body: 'Printable itemized receipts paired with verified OTP proof of delivery.',
              },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <RevealOnScroll key={item.title} delayMs={idx * 60}>
                  <div className="h-full rounded-2xl border border-border-subtle bg-surface p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md">
                    <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-text">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 font-display text-base font-bold text-orbit-navy">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-muted">{item.body}</p>
                  </div>
                </RevealOnScroll>
              );
            })}
          </div>
        </section>

        {/* 12. Customer Reviews */}
        <section className="border-t border-border-subtle bg-surface py-20 lg:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <RevealOnScroll className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-semibold uppercase tracking-widest text-electric-blue">
                Customer Reviews
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-orbit-navy sm:text-4xl">
                Trusted by operations teams across industries
              </h2>
            </RevealOnScroll>

            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {TESTIMONIALS.map((t, idx) => (
                <RevealOnScroll key={t.name} delayMs={idx * 80}>
                  <article className="flex h-full flex-col justify-between rounded-2xl border border-border-subtle bg-canvas/50 p-7 shadow-sm transition-all hover:-translate-y-0.5 hover:bg-surface hover:shadow-md">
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
                </RevealOnScroll>
              ))}
            </div>
          </div>
        </section>

        {/* 13. FAQ */}
        <section className="border-t border-border-subtle bg-canvas py-20">
          <div className="mx-auto max-w-4xl px-4 sm:px-6">
            <RevealOnScroll className="mb-10 text-center">
              <p className="text-xs font-semibold uppercase tracking-widest text-electric-blue">
                Frequently Asked Questions
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold text-orbit-navy">
                Clear answers before you ship
              </h2>
            </RevealOnScroll>
            <RevealOnScroll delayMs={70}>
              <FaqAccordion />
            </RevealOnScroll>
          </div>
        </section>

        {/* 14. Bottom CTA */}
        <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
          <RevealOnScroll>
            <div className="relative overflow-hidden rounded-3xl bg-orbit-navy px-6 py-14 text-white shadow-2xl sm:px-12 lg:flex lg:items-center lg:justify-between">
              <div className="fo-bg-grid-light absolute inset-0 opacity-40" />
              <div className="relative z-10 max-w-2xl">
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
              <div className="relative z-10 mt-8 flex flex-wrap gap-3 lg:mt-0">
                <Link
                  href="/register"
                  className="inline-flex items-center gap-2 rounded-lg bg-electric-blue px-6 py-3.5 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-electric-blue-hover"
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
          </RevealOnScroll>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
