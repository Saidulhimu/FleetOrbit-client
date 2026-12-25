'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, MapPin, ShieldCheck, Truck, Waypoints } from 'lucide-react';
import { cn } from '@/lib/utils';

interface HeroSlide {
  badge: string;
  headline: string;
  subheadline: string;
  image: string;
  alt: string;
  primaryCta: { label: string; href: string };
  secondaryCta: { label: string; href: string };
  highlight: string;
  icon: typeof Truck;
}

const SLIDES: HeroSlide[] = [
  {
    badge: 'Capacity-Safe Fleet Operations',
    headline: 'Every load, in its right orbit.',
    subheadline:
      'End-to-end shipment booking, transactional payload & volume checks, maintenance locking, and verified delivery — engineered for single-company logistics teams across Bangladesh.',
    image: '/images/hero-fleet.jpg',
    alt: 'Fleet Orbit delivery trucks departing a modern logistics hub at dusk',
    primaryCta: { label: 'Book Shipment', href: '/register' },
    secondaryCta: { label: 'Track Shipment', href: '/track' },
    highlight: 'Exact gram & ml validation · BDT paisa precision',
    icon: Truck,
  },
  {
    badge: '3-Column Dispatch Command Center',
    headline: 'Zero double-booking. Full control.',
    subheadline:
      'Pair confirmed consignments with eligible vehicles and licensed drivers inside PostgreSQL row-locked transactions — backed by partial unique database indexes.',
    image: '/images/hero-dispatch.jpg',
    alt: 'Fleet Orbit dark navy dispatch control room with real-time telemetry maps',
    primaryCta: { label: 'Explore Services', href: '/services' },
    secondaryCta: { label: 'Staff Sign In', href: '/login' },
    highlight: 'OrbitRing dual-ring gauge · Driver licence checks',
    icon: Waypoints,
  },
  {
    badge: 'Privacy-Safe e-POD Verification',
    headline: 'Proof at every handover.',
    subheadline:
      'Protect customers and dispatchers with 6-digit hashed OTP verification, 5-attempt brute-force lockout, photo or signature evidence, and immutable invoice snapshots.',
    image: '/images/hero-delivery.jpg',
    alt: 'Logistics courier scanning a freight package during verified delivery handover',
    primaryCta: { label: 'Track a Code', href: '/track' },
    secondaryCta: { label: 'Pricing Policy', href: '/pricing' },
    highlight: 'OTP + Evidence · SSLCommerz & COD tracking',
    icon: ShieldCheck,
  },
];

export function HeroCarousel() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => {
      setActive((current) => (current + 1) % SLIDES.length);
    }, 6000);
    return () => window.clearInterval(id);
  }, [paused]);

  const prev = () => setActive((c) => (c - 1 + SLIDES.length) % SLIDES.length);
  const next = () => setActive((c) => (c + 1) % SLIDES.length);

  return (
    <section
      className="relative h-[540px] w-full overflow-hidden bg-orbit-navy text-white sm:h-[580px] lg:h-[620px]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-label="Fleet Orbit showcase carousel"
    >
      {/* Background slides */}
      {SLIDES.map((slide, idx) => (
        <div
          key={slide.image}
          className={cn(
            'absolute inset-0 transition-opacity duration-700 ease-out',
            idx === active ? 'opacity-100' : 'pointer-events-none opacity-0',
          )}
          aria-hidden={idx !== active}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={slide.image}
            alt={slide.alt}
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B1B33]/95 via-[#0B1B33]/80 to-[#0B1B33]/35" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B1B33]/70 via-transparent to-transparent" />
        </div>
      ))}

      {/* Content */}
      <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-center px-4 sm:px-6">
        {SLIDES.map((slide, idx) => {
          if (idx !== active) return null;
          const Icon = slide.icon;
          return (
            <div key={slide.headline} className="max-w-2xl space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 backdrop-blur-sm">
                <Icon className="h-3.5 w-3.5 text-orbit-accent" aria-hidden="true" />
                <span className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-100">
                  {slide.badge}
                </span>
              </div>

              <h1 className="font-display text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
                {slide.headline}
              </h1>

              <p className="text-base leading-relaxed text-slate-200 sm:text-lg">
                {slide.subheadline}
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link
                  href={slide.primaryCta.href}
                  className="inline-flex items-center gap-2 rounded-md bg-electric-blue px-6 py-3 text-sm font-semibold text-white shadow-lg transition-colors hover:bg-electric-blue-hover"
                >
                  {slide.primaryCta.label}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href={slide.secondaryCta.href}
                  className="inline-flex items-center gap-2 rounded-md border border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
                >
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                  {slide.secondaryCta.label}
                </Link>
              </div>

              <p className="pt-2 font-mono text-xs text-emerald-live">{slide.highlight}</p>
            </div>
          );
        })}

        {/* Controls */}
        <div className="mt-10 flex items-center justify-between">
          <div className="flex items-center gap-2" role="tablist" aria-label="Slide selector">
            {SLIDES.map((slide, idx) => (
              <button
                key={slide.badge}
                type="button"
                role="tab"
                aria-selected={idx === active}
                aria-label={`Slide ${idx + 1}: ${slide.badge}`}
                onClick={() => setActive(idx)}
                className={cn(
                  'h-2 rounded-full transition-all duration-300',
                  idx === active ? 'w-8 bg-electric-blue' : 'w-2 bg-white/40 hover:bg-white/70',
                )}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={prev}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-orbit-navy/60 text-white backdrop-blur-sm hover:bg-white/20"
              aria-label="Previous slide"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={next}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-orbit-navy/60 text-white backdrop-blur-sm hover:bg-white/20"
              aria-label="Next slide"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
