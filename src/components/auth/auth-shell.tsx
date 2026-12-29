'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, Radio, ShieldCheck } from 'lucide-react';
import type { ReactNode } from 'react';
import { FleetOrbitLogo } from '@/components/ui/brand-logo';
import { cn } from '@/lib/utils';

interface AuthShellProps {
  mode: 'login' | 'register';
  title: string;
  subtitle: string;
  bannerImage: string;
  bannerAlt: string;
  bannerBadge: string;
  bannerHeadline: string;
  corridorLabel: string;
  corridorMeta: string;
  children: ReactNode;
  footerExtra?: ReactNode;
}

/**
 * Compact, signature FleetOrbit auth frame designed to fit cleanly inside a
 * standard laptop viewport (1366×768) with zero vertical scrolling.
 */
export function AuthShell({
  mode,
  title,
  subtitle,
  bannerImage,
  bannerAlt,
  bannerBadge,
  bannerHeadline,
  corridorLabel,
  corridorMeta,
  children,
  footerExtra,
}: AuthShellProps) {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-x-hidden bg-[#eef3f9] px-4 py-4 sm:px-6">
      {/* Subtle architectural dot grid + ambient brand mesh */}
      <div className="fo-bg-grid pointer-events-none fixed inset-0 opacity-70" aria-hidden="true" />
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -top-28 left-1/4 h-80 w-80 rounded-full bg-electric-blue/12 blur-3xl" />
        <div className="absolute right-1/4 -bottom-28 h-80 w-80 rounded-full bg-emerald-live/12 blur-3xl" />
      </div>

      {/* Slim top bar */}
      <div className="relative z-10 mb-2.5 flex w-full max-w-[860px] items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/90 bg-white/85 px-3 py-1 text-[11px] font-medium text-muted shadow-xs backdrop-blur-sm transition-colors hover:border-electric-blue/40 hover:text-orbit-navy"
        >
          <ArrowLeft className="h-3 w-3" />
          Back to Home
        </Link>
        <span className="hidden items-center gap-1.5 text-[11px] font-medium text-slate-600 sm:inline-flex">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-text" />
          Encrypted Session · Bangladesh
        </span>
      </div>

      {/* Signature Compact Floating Card */}
      <div className="fo-page-enter relative z-10 grid w-full max-w-[860px] overflow-hidden rounded-[22px] border border-white/80 bg-white shadow-[0_24px_60px_-24px_rgba(11,27,51,0.28)] ring-1 ring-slate-200/80 lg:grid-cols-12">
        {/* Left Visual & Telemetry Panel (unique Orbit identity) */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-orbit-navy p-6 text-white lg:col-span-5 lg:flex">
          <Image
            src={bannerImage}
            alt={bannerAlt}
            fill
            priority
            sizes="(max-width: 1024px) 0vw, 380px"
            className="object-cover object-center opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-[#071326]/95 via-[#0B1B33]/82 to-[#0d284d]/72" />

          {/* Subtle orbital ring SVG accent */}
          <svg
            className="pointer-events-none absolute -right-16 -bottom-16 h-64 w-64 opacity-20"
            viewBox="0 0 200 200"
            fill="none"
            aria-hidden="true"
          >
            <circle
              cx="100"
              cy="100"
              r="88"
              stroke="#10B981"
              strokeWidth="1.2"
              className="fo-route-dash"
            />
            <circle cx="100" cy="100" r="64" stroke="#3B82F6" strokeWidth="1.2" />
            <circle cx="100" cy="100" r="40" stroke="#ffffff" strokeWidth="0.8" strokeOpacity="0.5" />
          </svg>

          {/* Brand Logo */}
          <div className="relative z-10">
            <Link href="/" aria-label="Fleet Orbit Home">
              <FleetOrbitLogo variant="light" size="sm" />
            </Link>
          </div>

          {/* Punchy Headline + Mini Glass Stats */}
          <div className="relative z-10 my-auto space-y-4 py-6">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-live backdrop-blur-sm">
              <Radio className="h-3 w-3" />
              {bannerBadge}
            </span>
            <h2 className="font-display text-2xl font-bold leading-[1.16] tracking-tight text-white">
              {bannerHeadline}
            </h2>

            {/* Compact 3-stat glass grid */}
            <div className="grid grid-cols-3 gap-2 pt-1">
              {[
                { val: '64', lbl: 'Districts' },
                { val: '98.6%', lbl: 'On-Time' },
                { val: 'OTP', lbl: 'Verified' },
              ].map((stat) => (
                <div
                  key={stat.lbl}
                  className="rounded-xl border border-white/12 bg-white/[0.07] px-2 py-2.5 text-center backdrop-blur-md"
                >
                  <p className="font-display text-sm font-bold text-white">{stat.val}</p>
                  <p className="mt-0.5 text-[10px] text-slate-300">{stat.lbl}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Live Corridor Floating Pill */}
          <div className="relative z-10 flex items-center justify-between gap-2 rounded-xl border border-white/12 bg-white/[0.07] px-3 py-2.5 backdrop-blur-md">
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold text-white">
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-live text-emerald-live fo-pulse-dot" />
                <span className="truncate">{corridorLabel}</span>
              </p>
              <p className="mt-0.5 text-[10px] text-slate-300">{corridorMeta}</p>
            </div>
            <span className="shrink-0 rounded-md bg-electric-blue/25 px-2 py-0.5 font-mono text-[10px] font-semibold text-blue-200">
              BDT
            </span>
          </div>
        </div>

        {/* Right Compact Form Panel */}
        <div className="relative flex flex-col justify-center bg-white px-6 py-5 sm:px-8 sm:py-6 lg:col-span-7">
          {/* Thin brand accent top bar on desktop */}
          <div className="absolute top-0 right-0 left-0 h-1 bg-gradient-to-r from-orbit-navy via-electric-blue to-emerald-live" />

          {/* Mobile Brand Header */}
          <div className="mb-3 lg:hidden">
            <Link href="/">
              <FleetOrbitLogo variant="dark" size="sm" />
            </Link>
          </div>

          {/* Compact Segmented Mode Switch */}
          <div className="mb-4 grid grid-cols-2 rounded-xl border border-slate-200 bg-slate-100/90 p-0.5">
            <Link
              href="/login"
              className={cn(
                'rounded-[9px] py-1.5 text-center text-xs font-semibold transition-all',
                mode === 'login'
                  ? 'bg-orbit-navy text-white shadow-sm'
                  : 'text-slate-600 hover:text-orbit-navy',
              )}
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className={cn(
                'rounded-[9px] py-1.5 text-center text-xs font-semibold transition-all',
                mode === 'register'
                  ? 'bg-orbit-navy text-white shadow-sm'
                  : 'text-slate-600 hover:text-orbit-navy',
              )}
            >
              Create Account
            </Link>
          </div>

          <div className="mb-3.5">
            <h1 className="font-display text-xl font-bold tracking-tight text-orbit-navy sm:text-[22px]">
              {title}
            </h1>
            <p className="mt-0.5 text-xs text-muted">{subtitle}</p>
          </div>

          {children}
        </div>
      </div>

      {/* Optional compact footer content below the card */}
      {footerExtra && <div className="relative z-10 mt-2.5 w-full max-w-[860px]">{footerExtra}</div>}
    </div>
  );
}
