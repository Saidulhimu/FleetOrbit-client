'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { ChevronDown, LayoutDashboard, LogOut, Menu, User, X } from 'lucide-react';
import { useAuth } from '@/components/providers/auth-provider';
import { FleetOrbitLogo } from '@/components/ui/brand-logo';
import { getRoleHomePath, ROLE_LABELS } from '@/types/domain';
import { cn } from '@/lib/utils';

const publicNavLinks = [
  { href: '/', label: 'Home' },
  { href: '/services', label: 'Services' },
  { href: '/pricing', label: 'Pricing' },
  { href: '/track', label: 'Track' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
];

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export function PublicHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  async function handleLogout() {
    setProfileOpen(false);
    setMenuOpen(false);
    await logout();
    router.push('/');
  }

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-orbit-navy/95 text-white backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="focus:outline-none">
          <FleetOrbitLogo variant="light" size="md" />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="Public navigation">
          {publicNavLinks.map((link) => {
            const active =
              link.href === '/' ? pathname === '/' : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'rounded-md px-3 py-2 text-sm font-medium transition-colors',
                  active
                    ? 'bg-white/10 text-white'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white',
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Auth Controls */}
        <div className="hidden items-center gap-3 md:flex">
          {loading ? (
            <div className="h-9 w-28 animate-pulse rounded-md bg-white/10" />
          ) : user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen((prev) => !prev)}
                className="flex items-center gap-2.5 rounded-full border border-white/15 bg-white/5 py-1 pr-3 pl-1 transition-colors hover:bg-white/10"
                aria-expanded={profileOpen}
                aria-haspopup="menu"
              >
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-electric-blue font-mono text-xs font-bold text-white ring-2 ring-emerald-live/50">
                  {getInitials(user.name)}
                </span>
                <span className="text-left leading-tight">
                  <span className="block max-w-[120px] truncate text-xs font-semibold text-white">
                    {user.name}
                  </span>
                  <span className="block font-mono text-[10px] text-emerald-live">
                    {ROLE_LABELS[user.role]}
                  </span>
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-slate-300" />
              </button>

              {profileOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-56 rounded-lg border border-border-subtle bg-surface p-1.5 text-ink shadow-xl"
                >
                  <div className="border-b border-border-subtle px-3 py-2">
                    <p className="truncate text-xs font-semibold text-orbit-navy">{user.name}</p>
                    <p className="truncate font-mono text-[11px] text-muted">{user.email}</p>
                  </div>
                  <Link
                    href={getRoleHomePath(user.role)}
                    onClick={() => setProfileOpen(false)}
                    className="mt-1 flex items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-slate-100"
                  >
                    <LayoutDashboard className="h-4 w-4 text-electric-blue" />
                    Go to Dashboard
                  </Link>
                  <Link
                    href={`${getRoleHomePath(user.role).replace('/dashboard', '')}/profile`}
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-slate-100"
                  >
                    <User className="h-4 w-4 text-muted" />
                    Profile Settings
                  </Link>
                  <button
                    type="button"
                    onClick={() => void handleLogout()}
                    className="mt-1 flex w-full items-center gap-2 rounded-md border-t border-border-subtle px-3 py-2 text-sm text-status-danger hover:bg-red-50"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-md px-3.5 py-2 text-sm font-medium text-slate-200 transition-colors hover:text-white"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="rounded-md bg-electric-blue px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-electric-blue-hover"
              >
                Book Shipment
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="rounded-md p-2 text-slate-200 hover:bg-white/10 md:hidden"
          aria-label="Toggle navigation menu"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {menuOpen && (
        <div className="border-t border-white/10 bg-orbit-navy px-4 py-4 md:hidden">
          <nav className="flex flex-col space-y-1">
            {publicNavLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="rounded-md px-3 py-2 text-sm font-medium text-slate-200 hover:bg-white/10 hover:text-white"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="mt-4 border-t border-white/10 pt-4">
            {user ? (
              <div className="space-y-2">
                <div className="flex items-center gap-2.5 px-2">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-signal-orange font-mono text-xs font-bold text-white">
                    {getInitials(user.name)}
                  </span>
                  <div className="text-xs">
                    <p className="font-semibold text-white">{user.name}</p>
                    <p className="font-mono text-[10px] text-teal-300">{ROLE_LABELS[user.role]}</p>
                  </div>
                </div>
                <Link
                  href={getRoleHomePath(user.role)}
                  onClick={() => setMenuOpen(false)}
                  className="block rounded-md bg-electric-blue px-4 py-2 text-center text-sm font-semibold text-white"
                >
                  Open Dashboard
                </Link>
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  className="w-full rounded-md border border-white/20 px-4 py-2 text-sm text-white"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  href="/login"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-md border border-white/20 px-4 py-2 text-center text-sm font-medium text-white"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-md bg-electric-blue px-4 py-2 text-center text-sm font-semibold text-white"
                >
                  Book Now
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

export function PublicFooter() {
  return (
    <footer className="border-t border-white/10 bg-orbit-navy text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        <div className="space-y-3">
          <FleetOrbitLogo variant="light" size="md" />
          <p className="text-sm leading-relaxed text-slate-400">
            Every load, in its right orbit. Single-company fleet dispatch, strict capacity
            guardrails, and OTP-verified delivery across Bangladesh.
          </p>
          <p className="font-mono text-xs text-teal-400">Currency: BDT (paisa integer precision)</p>
        </div>

        <div>
          <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-white">
            Platform
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link href="/services" className="hover:text-white">Services &amp; Fleet</Link></li>
            <li><Link href="/pricing" className="hover:text-white">Pricing Policy (BDT)</Link></li>
            <li><Link href="/track" className="hover:text-white">Public Tracking</Link></li>
            <li><Link href="/register" className="hover:text-white">Customer Booking</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-white">
            Company
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link href="/about" className="hover:text-white">About Fleet Orbit</Link></li>
            <li><Link href="/contact" className="hover:text-white">Contact Operations</Link></li>
            <li><Link href="/privacy" className="hover:text-white">Privacy Policy</Link></li>
            <li><Link href="/terms" className="hover:text-white">Terms of Service</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-white">
            Operations Desk
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
            <li>Tejgaon Hub, Dhaka, Bangladesh</li>
            <li className="font-mono text-xs">dispatch@fleetorbit.local</li>
            <li className="font-mono text-xs">support@fleetorbit.local</li>
            <li className="pt-1">
              <Link href="/login" className="font-medium text-emerald-live hover:underline">
                Staff &amp; Customer Sign In →
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-5 text-xs text-slate-400 sm:px-6">
          <span>© 2026 Fleet Orbit. All rights reserved.</span>
          <span className="font-mono">Single-company logistics operations platform</span>
        </div>
      </div>
    </footer>
  );
}
