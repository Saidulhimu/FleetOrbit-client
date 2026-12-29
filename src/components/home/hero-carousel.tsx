'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';

interface HeroSlide {
  id: string;
  label: string;
  headline: string;
  subheadline: string;
  image: string;
  alt: string;
  imagePosition: string;
  primaryCta: { label: string; href: string };
  secondaryCta: { label: string; href: string };
  metrics: Array<{ value: string; label: string }>;
}

const SLIDES: HeroSlide[] = [
  {
    id: 'fleet-convoy',
    label: 'Fleet Orbit Highway Convoy',
    headline: 'Every load, in its right orbit.',
    subheadline:
      'Reliable freight, scheduled dispatch, and verified door-to-door delivery connecting factories, distributors, and retail teams across all 64 districts of Bangladesh.',
    image: '/images/hero.jpg',
    alt: 'Fleet Orbit branded box trucks and delivery vans driving along a Bangladesh highway at sunrise',
    imagePosition: 'object-[68%_center]',
    primaryCta: { label: 'Book Shipment', href: '/register' },
    secondaryCta: { label: 'Explore Services', href: '/services' },
    metrics: [
      { value: '64', label: 'Districts Reached' },
      { value: '98.6%', label: 'On-Time Handover' },
      { value: '24/7', label: 'Dhaka Dispatch Desk' },
    ],
  },
  {
    id: 'command-center',
    label: 'Dhaka Dispatch Command Center',
    headline: 'Coordinated routes across every division.',
    subheadline:
      'Our Dhaka dispatch desk connects Chattogram Port, Sylhet, Rajshahi, Khulna, Rangpur, Barishal, and Mymensingh with live milestone visibility and balanced vehicle loads.',
    image: '/images/hero-dispatch.webp',
    alt: 'Fleet Orbit Dhaka dispatch command center displaying a live Bangladesh corridor map',
    imagePosition: 'object-[62%_center]',
    primaryCta: { label: 'Get Started Free', href: '/register' },
    secondaryCta: { label: 'Estimate Cost', href: '/pricing' },
    metrics: [
      { value: '8 Hubs', label: 'Division Network' },
      { value: 'Live', label: 'Route Oversight' },
      { value: '0%', label: 'Overload Tolerance' },
    ],
  },
  {
    id: 'express-handover',
    label: 'Express Priority Delivery',
    headline: 'Urgent cargo delivered right on schedule.',
    subheadline:
      'Dedicated priority vans and verified one-time passcode handover for time-critical retail, medical, and commercial consignments with instant digital proof.',
    image: '/images/hero-delivery.webp',
    alt: 'Fleet Orbit Bangladeshi delivery specialist scanning a parcel at a Dhaka distribution dock',
    imagePosition: 'object-[55%_25%]',
    primaryCta: { label: 'View Pricing', href: '/pricing' },
    secondaryCta: { label: 'Our Services', href: '/services#express' },
    metrics: [
      { value: 'Same-Day', label: 'Dhaka Metro' },
      { value: 'BDT', label: 'Locked Upfront Rates' },
      { value: 'OTP', label: 'Verified Delivery' },
    ],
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

  return (
    <section
      className="relative h-[520px] w-full overflow-hidden bg-[#061124] text-white sm:h-[550px] lg:h-[calc(100svh-72px)] lg:min-h-[500px] lg:max-h-[620px]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-label="Fleet Orbit hero showcase"
    >
      {/* Background slides (lazy mount inactive slides for fast initial load) */}
      {SLIDES.map((slide, idx) => (
        <div
          key={slide.id}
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
              className={cn(
                'object-cover',
                slide.imagePosition,
                idx === active && 'fo-kenburns',
              )}
            />
          )}

          {/* Directional left-to-right navy gradient for crisp text contrast without muddying the right side */}
          <div className="absolute inset-0 bg-[linear-gradient(95deg,rgba(6,17,36,0.94)_0%,rgba(11,27,51,0.8)_36%,rgba(11,27,51,0.28)_66%,rgba(11,27,51,0.06)_100%)]" />
          {/* Subtle top & bottom edge vignette for header and bottom metrics bar */}
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(6,17,36,0.26)_0%,rgba(6,17,36,0)_22%,rgba(6,17,36,0)_64%,rgba(6,17,36,0.82)_100%)]" />
          {/* Ambient lower-left brand blue depth */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_0%_100%,rgba(37,99,235,0.22)_0%,transparent_55%)]" />
        </div>
      ))}

      {/* Content */}
      <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-between px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-11">
        <div key={currentSlide.id} className="fo-hero-in my-auto max-w-xl space-y-4 sm:space-y-5">
          <h1 className="font-display text-3xl font-bold leading-[1.08] tracking-tight text-white drop-shadow-[0_2px_16px_rgba(0,0,0,0.35)] sm:text-4xl lg:text-[52px]">
            {currentSlide.headline}
          </h1>

          <p className="max-w-lg text-sm leading-relaxed text-slate-200/95 sm:text-base">
            {currentSlide.subheadline}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href={currentSlide.primaryCta.href}
              className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-electric-blue to-[#1d4ed8] px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-950/40 transition-all hover:-translate-y-0.5 hover:from-[#1d4ed8] hover:to-[#1e40af] sm:px-6 sm:py-3"
            >
              {currentSlide.primaryCta.label}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href={currentSlide.secondaryCta.href}
              className="inline-flex items-center gap-2 rounded-lg border border-white/30 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-md transition-all hover:-translate-y-0.5 hover:bg-white/20 sm:px-6 sm:py-3"
            >
              <Clock className="h-4 w-4" aria-hidden="true" />
              {currentSlide.secondaryCta.label}
            </Link>
          </div>
        </div>

        {/* Bottom bar: metrics + controls */}
        <div className="mt-6 flex flex-wrap items-end justify-between gap-4 border-t border-white/15 pt-4 sm:gap-6 sm:pt-5">
          <div className="flex flex-wrap items-center gap-6 sm:gap-10">
            {currentSlide.metrics.map((metric) => (
              <div key={metric.label}>
                <p className="font-display text-xl font-bold text-white sm:text-2xl">
                  {metric.value}
                </p>
                <p className="text-[11px] font-medium text-slate-300 sm:text-xs">{metric.label}</p>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-3.5">
            <div className="flex items-center gap-2" role="tablist" aria-label="Slide selector">
              {SLIDES.map((slide, idx) => (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === active}
                  aria-label={`Slide ${idx + 1}: ${slide.label}`}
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
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-[#061124]/60 text-white backdrop-blur-sm transition-colors hover:bg-white/20"
                aria-label="Previous slide"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={next}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-[#061124]/60 text-white backdrop-blur-sm transition-colors hover:bg-white/20"
                aria-label="Next slide"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
