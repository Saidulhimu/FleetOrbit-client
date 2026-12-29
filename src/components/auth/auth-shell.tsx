'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, Lock } from 'lucide-react';
import type { ReactNode } from 'react';
import { FleetOrbitLogo } from '@/components/ui/brand-logo';
import { cn } from '@/lib/utils';

interface AuthShellProps {
  mode: 'login' | 'register';
  title: string;
  subtitle: string;
  bannerImage: string;
  bannerAlt: string;
  bannerHeadline: string;
  bannerNote: string;
  topBarExtra?: ReactNode;
  children: ReactNode;
  footer: ReactNode;
}

/**
 * Unified, fixed-height auth layout so /login and /register keep the exact
 * same frame size, alignment, and calm editorial feel without layout jump.
 */
export function AuthShell({
  mode,
  title,
  subtitle,
  bannerImage,
  bannerAlt,
  bannerHeadline,
  bannerNote,
  topBarExtra,
  children,
  footer,
}: AuthShellProps) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#f4f6f9] px-4 py-3 sm:px-6">
      {/* Minimal top navigation bar */}
      <div className="mb-2.5 flex w-full max-w-[820px] items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 transition-colors hover:text-orbit-navy"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Fleet Orbit
        </Link>

        <div className="flex items-center gap-3">
          {topBarExtra}
          <span className="hidden items-center gap-1.5 text-[11px] font-medium text-slate-500 sm:inline-flex">
            <Lock className="h-3 w-3 text-slate-400" />
            Secure sign-in
          </span>
        </div>
      </div>

      {/* Unified fixed-height card (identical size for both Sign In and Sign Up) */}
      <div className="grid w-full max-w-[820px] overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04),0_14px_34px_-14px_rgba(11,27,51,0.14)] lg:h-[510px] lg:grid-cols-12">
        {/* Left editorial photograph panel */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-orbit-navy p-7 text-white lg:col-span-5 lg:flex">
          <Image
            src={bannerImage}
            alt={bannerAlt}
            fill
            priority
            sizes="360px"
            className="object-cover object-center"
          />
          {/* Clean, natural photographic darkening scrim */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#071427]/95 via-[#0b1b33]/55 to-[#0b1b33]/65" />

          <div className="relative z-10">
            <Link href="/" aria-label="Fleet Orbit Home">
              <FleetOrbitLogo variant="light" size="sm" />
            </Link>
          </div>

          <div className="relative z-10 space-y-3">
            <h2 className="font-display text-[22px] font-semibold leading-[1.2] tracking-tight text-white">
              {bannerHeadline}
            </h2>
            <p className="text-xs leading-relaxed text-slate-300">{bannerNote}</p>
            <div className="border-t border-white/15 pt-3 text-[11px] text-slate-400">
              Fleet Orbit Logistics Ltd. &middot; Dhaka, Bangladesh
            </div>
          </div>
        </div>

        {/* Right form panel — exact inner width aligns Google GSI button cleanly with primary button */}
        <div className="flex h-full flex-col justify-between bg-white px-6 py-5 sm:px-9 sm:py-5 lg:col-span-7">
          <div className="mx-auto flex h-full w-full max-w-[388px] flex-col">
            {/* Mobile brand logo */}
            <div className="mb-3 lg:hidden">
              <Link href="/">
                <FleetOrbitLogo variant="dark" size="sm" />
              </Link>
            </div>

            {/* Understated editorial underline tabs */}
            <div className="mb-4 flex border-b border-slate-200" role="tablist">
              <Link
                href="/login"
                role="tab"
                aria-selected={mode === 'login'}
                className={cn(
                  '-mb-px flex-1 border-b-2 pb-2 text-center text-xs font-semibold transition-colors',
                  mode === 'login'
                    ? 'border-orbit-navy text-orbit-navy'
                    : 'border-transparent text-slate-500 hover:text-orbit-navy',
                )}
              >
                Sign In
              </Link>
              <Link
                href="/register"
                role="tab"
                aria-selected={mode === 'register'}
                className={cn(
                  '-mb-px flex-1 border-b-2 pb-2 text-center text-xs font-semibold transition-colors',
                  mode === 'register'
                    ? 'border-orbit-navy text-orbit-navy'
                    : 'border-transparent text-slate-500 hover:text-orbit-navy',
                )}
              >
                Create Account
              </Link>
            </div>

            {/* Heading */}
            <div className="mb-3.5">
              <h1 className="font-display text-[21px] font-semibold tracking-tight text-slate-900">
                {title}
              </h1>
              <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>
            </div>

            {/* Form body stretches cleanly to keep footer pinned identically across tabs */}
            <div className="flex flex-1 flex-col">{children}</div>

            {/* Footer pinned to bottom of card */}
            <div className="mt-auto pt-2.5 text-center text-[11px] text-slate-500">{footer}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
