'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Clock,
  ShieldCheck,
  Truck,
  Zap,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface HeroSlide {
  badge: string;
  headline: string;
  subheadline: string;
  image: string;
  alt: string;
  primaryCta: { label: string; href: string };
  secondaryCta: { label: string; href: string };
  metrics: Array<{ value: string; label: string }>;
  icon: typeof Truck;
}

const SLIDES: HeroSlide[] = [
  {
    badge: 'Nationwide Commercial Logistics',
    headline: 'Every load, in its right orbit.',
    subheadline:
      'Reliable freight, scheduled dispatch, and verified door-to-door delivery connecting businesses across Bangladesh — built for speed, safety, and complete peace of mind.',
    image: '/images/hero-fleet.webp',
    alt: 'Fleet Orbit delivery trucks lined up at a modern logistics hub at dusk',
    primaryCta: { label: 'Book Shipment', href: '/register' },
    secondaryCta: { label: 'Explore Services', href: '/services' },
    metrics: [
      { value: '64', label: 'Districts Reached' },
      { value: '98.6%', label: 'On-Time Handover' },
      { value: '24/7', label: 'Dispatch Support' },
    ],
    icon: Truck,
  },
  {
    badge: 'Express Priority Corridors',
    headline: 'Urgent cargo delivered right on schedule.',
    subheadline:
      'Dedicated priority vans and express inter-city routes for time-critical retail, medical, and commercial consignments with live milestone updates from pickup to doorstep.',
    image: '/images/service-express.webp',
    alt: 'Fleet Orbit express delivery van moving along an elevated city highway at twilight',
    primaryCta: { label: 'View Pricing', href: '/pricing' },
    secondaryCta: { label: 'Our Services', href: '/services#express' },
    metrics: [
      { value: 'Same-Day', label: 'Metro Express' },
      { value: 'BDT', label: 'Locked Upfront Rates' },
      { value: 'Live', label: 'Status Visibility' },
    ],
    icon: Zap,
  },
  {
    badge: 'Verified & Protected Handover',
    headline: 'Proof and accountability at every stop.',
    subheadline:
      'Every delivery closes with one-time passcode confirmation, digital signature or photo proof, and instant invoicing — keeping senders and receivers protected on every order.',
    image: '/images/service-standard.webp',
    alt: 'Fleet Orbit medium-duty trucks crossing a wide modern highway bridge',
    primaryCta: { label: 'Create Account', href: '/register' },
    secondaryCta: { label: 'Contact Sales', href: '/contact' },
    metrics: [
      { value: 'OTP', label: 'Verified Delivery' },
      { value: 'COD', label: '& Online Payments' },
      { value: '100%', label: 'Digital Receipts' },
    ],
    icon: ShieldCheck,
  },
];

export function HeroCarousel() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [mountedSlides, setMountedSlides] = useState<number[]>([0]);

  useEffect(() => {
    setMountedSlides((prev) => (prev.includes(active) ? prev : [...prev, active]));
  }, [active]);

  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => {
      setActive((current) => (current + 1) % SLIDES.length);
    }, 6500);
    return () => window.clearInterval(id);
  }, [paused]);

  const prev = () => setActive((c) => (c - 1 + SLIDES.length) % SLIDES.length);
  const next = () => setActive((c) => (c + 1) % SLIDES.length);

  const currentSlide = SLIDES[active] ?? SLIDES[0]!;
  const ActiveIcon = currentSlide.icon;

  return (
    <section
      className="relative min-h-[580px] w-full overflow-hidden bg-orbit-navy text-white sm:min-h-[620px] lg:min-h-[660px]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-label="Fleet Orbit hero showcase"
    >
      {/* Background slides (only mount active/visited slides for faster initial load) */}
      {SLIDES.map((slide, idx) => (
        <div
          key={slide.image}
          className={cn(
            'absolute inset-0 transition-opacity duration-700 ease-out',
            idx === active ? 'opacity-100' : 'pointer-events-none opacity-0',
          )}
          aria-hidden={idx !== active}
        >
          {mountedSlides.includes(idx) && (
            <Image
              src={slide.image}
              alt={slide.alt}
              fill
              priority={idx === 0}
              loading={idx === 0 ? 'eager' : 'lazy'}
              sizes="100vw"
              className="object-cover object-center"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B1B33]/95 via-[#0B1B33]/78 to-[#0B1B33]/30" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B1B33]/85 via-transparent to-[#0B1B33]/30" />
        </div>
      ))}

      {/* Content */}
      <div className="relative z-10 mx-auto flex min-h-[580px] max-w-7xl flex-col justify-between px-4 py-16 sm:min-h-[620px] sm:px-6 lg:min-h-[660px] lg:px-8 lg:py-20">
        <div className="my-auto max-w-2xl space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 backdrop-blur-md">
            <ActiveIcon className="h-3.5 w-3.5 text-emerald-live" aria-hidden="true" />
            <span className="text-xs font-semibold tracking-wide text-slate-100">
              {currentSlide.badge}
            </span>
          </div>

          <h1 className="font-display text-4xl font-bold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[62px]">
            {currentSlide.headline}
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-slate-200 sm:text-lg">
            {currentSlide.subheadline}
          </p>

          <div className="flex flex-wrap items-center gap-3.5 pt-2">
            <Link
              href={currentSlide.primaryCta.href}
              className="inline-flex items-center gap-2 rounded-lg bg-electric-blue px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-950/30 transition-all hover:-translate-y-0.5 hover:bg-electric-blue-hover"
            >
              {currentSlide.primaryCta.label}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href={currentSlide.secondaryCta.href}
              className="inline-flex items-center gap-2 rounded-lg border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
            >
              <Clock className="h-4 w-4" aria-hidden="true" />
              {currentSlide.secondaryCta.label}
            </Link>
          </div>
        </div>

        {/* Bottom bar: metrics + controls */}
        <div className="mt-12 flex flex-wrap items-end justify-between gap-6 border-t border-white/15 pt-6">
          <div className="flex flex-wrap items-center gap-8 sm:gap-12">
            {currentSlide.metrics.map((metric) => (
              <div key={metric.label}>
                <p className="font-display text-2xl font-bold text-white sm:text-3xl">
                  {metric.value}
                </p>
                <p className="text-xs font-medium text-slate-300">{metric.label}</p>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-4">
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
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-orbit-navy/60 text-white backdrop-blur-sm transition-colors hover:bg-white/20"
                aria-label="Previous slide"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={next}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-orbit-navy/60 text-white backdrop-blur-sm transition-colors hover:bg-white/20"
                aria-label="Next slide"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
