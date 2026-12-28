import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Handshake,
  MapPin,
  ShieldCheck,
  Target,
} from 'lucide-react';
import { PublicFooter, PublicHeader } from '@/components/layout/public-shell';
import { AnimatedCounter, RevealOnScroll } from '@/components/ui/motion';

const VALUES = [
  {
    icon: ShieldCheck,
    title: 'Safety Without Compromise',
    body: 'We never overload trucks or cut corners on vehicle inspections. Every journey starts only when vehicle, driver, and cargo capacity align.',
  },
  {
    icon: Clock,
    title: 'Schedules You Can Plan Around',
    body: 'Businesses depend on consistency. Our fixed hub departures and active coordination keep supply chains moving on time.',
  },
  {
    icon: Handshake,
    title: 'Clear Accountability',
    body: 'From upfront quotes to passcode-verified handover, every party sees the same honest record of where cargo stands.',
  },
  {
    icon: Award,
    title: 'Built for Long-Term Partners',
    body: 'Whether you ship once a month or move daily factory loads, you get attentive support from a team that knows your corridors.',
  },
];

const STATS = [
  { target: 64, decimals: 0, suffix: '', label: 'Districts Connected' },
  { target: 8, decimals: 0, suffix: '', label: 'Regional Operations Hubs' },
  { target: 98.6, decimals: 1, suffix: '%', label: 'On-Time Delivery Rate' },
  { target: 100, decimals: 0, suffix: '%', label: 'Verified OTP Handovers' },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-canvas text-ink">
      <PublicHeader />
      <main>
        {/* Hero */}
        <section className="relative overflow-hidden bg-orbit-navy py-20 text-white lg:py-24">
          <Image
            src="/images/our-company.webp"
            alt="Fleet Orbit regional logistics hub"
            fill
            priority
            sizes="100vw"
            className="object-cover opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B1B33] via-[#0B1B33]/90 to-[#0B1B33]/65" />
          <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-semibold uppercase tracking-widest text-emerald-live">
              About Fleet Orbit
            </p>
            <h1 className="mt-3 max-w-3xl font-display text-4xl font-bold leading-tight sm:text-5xl">
              Bringing discipline, visibility, and trust to everyday freight.
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300">
              Fleet Orbit is a modern logistics and delivery company dedicated to helping businesses
              across Bangladesh move goods safely, predictably, and with complete transparency.
            </p>
          </div>
        </section>

        {/* Stats Strip */}
        <section className="border-b border-border-subtle bg-surface">
          <div className="mx-auto grid max-w-7xl grid-cols-2 divide-y divide-border-subtle px-4 sm:px-6 lg:grid-cols-4 lg:divide-x lg:divide-y-0 lg:px-8">
            {STATS.map((stat) => (
              <div key={stat.label} className="px-4 py-8 text-center">
                <p className="font-display text-3xl font-bold text-orbit-navy sm:text-4xl">
                  <AnimatedCounter target={stat.target} decimals={stat.decimals} suffix={stat.suffix} />
                </p>
                <p className="mt-1 text-xs font-medium text-muted sm:text-sm">{stat.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Story Split Section */}
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <RevealOnScroll className="space-y-5 lg:col-span-6">
              <p className="text-xs font-semibold uppercase tracking-widest text-electric-blue">
                Our Story
              </p>
              <h2 className="font-display text-3xl font-bold leading-tight text-orbit-navy sm:text-4xl">
                Replacing phone-call guesswork with dependable operations.
              </h2>
              <p className="text-sm leading-relaxed text-muted sm:text-base">
                Too many businesses in Bangladesh still rely on scattered spreadsheets, informal
                brokers, and verbal delivery confirmations — leading to late arrivals, unexpected
                charges, and damaged cargo.
              </p>
              <p className="text-sm leading-relaxed text-muted sm:text-base">
                We built Fleet Orbit to set a higher standard: one coordinated fleet, clear upfront
                BDT rates, disciplined vehicle safety checks, and verified proof at every delivery
                doorstep.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href="/services"
                  className="inline-flex items-center gap-2 rounded-lg bg-orbit-navy px-5 py-2.5 text-sm font-semibold text-white hover:bg-orbit-navy-soft"
                >
                  Explore Services
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 rounded-lg border border-border-subtle bg-surface px-5 py-2.5 text-sm font-semibold text-orbit-navy hover:bg-slate-100"
                >
                  Contact Our Team
                </Link>
              </div>
            </RevealOnScroll>

            <RevealOnScroll delayMs={90} className="lg:col-span-6">
              <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-border-subtle shadow-xl">
                <Image
                  src="/images/fleet-command.webp"
                  alt="Bangladeshi Fleet Orbit operations specialists reviewing routes in Dhaka office"
                  fill
                  loading="lazy"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
            </RevealOnScroll>
          </div>
        </section>

        {/* Mission & Vision */}
        <section className="border-y border-border-subtle bg-surface py-20">
          <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 md:grid-cols-2 lg:px-8">
            <div className="rounded-2xl border border-border-subtle bg-canvas/70 p-8">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-orbit-navy text-white">
                <Target className="h-5 w-5" />
              </div>
              <h2 className="mt-5 font-display text-2xl font-bold text-orbit-navy">Our Mission</h2>
              <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
                To deliver every shipment safely, on schedule, and at a fair transparent price —
                giving businesses total confidence in their supply chain across Bangladesh.
              </p>
            </div>
            <div className="rounded-2xl border border-border-subtle bg-orbit-navy p-8 text-white">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-emerald-live">
                <MapPin className="h-5 w-5" />
              </div>
              <h2 className="mt-5 font-display text-2xl font-bold">Our Vision</h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
                To become Bangladesh’s most dependable commercial logistics network — recognized for
                punctual corridors, responsible fleet care, and effortless customer experience.
              </p>
            </div>
          </div>
        </section>

        {/* Core Values */}
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-electric-blue">
              How We Work
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-orbit-navy sm:text-4xl">
              The principles behind every delivery
            </h2>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map((val) => {
              const Icon = val.icon;
              return (
                <article
                  key={val.title}
                  className="rounded-2xl border border-border-subtle bg-surface p-6 shadow-sm transition-shadow hover:shadow-md"
                >
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-electric-blue">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-bold text-orbit-navy">
                    {val.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{val.body}</p>
                </article>
              );
            })}
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-orbit-navy px-6 py-12 text-white sm:px-12 lg:flex lg:items-center lg:justify-between">
            <div className="max-w-xl">
              <h2 className="font-display text-2xl font-bold sm:text-3xl">
                Ready to partner with Fleet Orbit?
              </h2>
              <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-300">
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-live" />
                  Transparent BDT rates
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-live" />
                  Verified handover
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-live" />
                  Dedicated support
                </li>
              </ul>
            </div>
            <div className="mt-6 flex flex-wrap gap-3 lg:mt-0">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-lg bg-electric-blue px-6 py-3 text-sm font-semibold text-white hover:bg-electric-blue-hover"
              >
                Create Account
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/pricing"
                className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-white/10 px-6 py-3 text-sm font-semibold text-white hover:bg-white/20"
              >
                View Pricing
              </Link>
            </div>
          </div>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
