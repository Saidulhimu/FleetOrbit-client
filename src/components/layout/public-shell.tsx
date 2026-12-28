'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  Package,
  Phone,
  Mail,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '@/components/providers/auth-provider';
import { FleetOrbitLogo } from '@/components/ui/brand-logo';
import { getRoleHomePath, ROLE_LABELS } from '@/types/domain';
import { cn } from '@/lib/utils';

interface NavLinkItem {
  href: string;
  label: string;
  customerOnly?: boolean;
}

const NAV_LINKS: NavLinkItem[] = [
  { href: '/', label: 'Home' },
  { href: '/services', label: 'Services' },
  { href: '/pricing', label: 'Pricing' },
  { href: '/track', label: 'Track', customerOnly: true },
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
  const profileRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!profileOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setProfileOpen(false);
    }
    function onClickOutside(event: MouseEvent) {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, [profileOpen]);

  const visibleNavLinks = NAV_LINKS.filter(
    (link) => !link.customerOnly || user?.role === 'CUSTOMER',
  );

  async function handleLogout() {
    setProfileOpen(false);
    setMenuOpen(false);
    await logout();
    router.push('/');
  }

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-orbit-navy/95 text-white backdrop-blur-md">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="shrink-0 focus:outline-none" aria-label="Fleet Orbit Home">
          <FleetOrbitLogo variant="light" size="md" />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary navigation">
          {visibleNavLinks.map((link) => {
            const active =
              link.href === '/' ? pathname === '/' : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'relative rounded-lg px-3.5 py-2 text-sm font-medium transition-colors',
                  active
                    ? 'bg-white/10 text-white'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white',
                )}
              >
                {link.label}
                {active && (
                  <span className="absolute inset-x-3.5 bottom-1 h-0.5 rounded-full bg-electric-blue" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Auth Controls */}
        <div className="hidden items-center gap-3 md:flex">
          {loading ? (
            <div className="h-9 w-28 animate-pulse rounded-lg bg-white/10" />
          ) : user ? (
            <div ref={profileRef} className="relative">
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
                  <span className="block max-w-[130px] truncate text-xs font-semibold text-white">
                    {user.name}
                  </span>
                  <span className="block text-[10px] font-medium text-emerald-live">
                    {ROLE_LABELS[user.role]}
                  </span>
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-slate-300" />
              </button>

              {profileOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-60 rounded-xl border border-border-subtle bg-surface p-1.5 text-ink shadow-2xl"
                >
                  <div className="border-b border-border-subtle px-3 py-2.5">
                    <p className="truncate text-xs font-semibold text-orbit-navy">{user.name}</p>
                    <p className="truncate text-[11px] text-muted">{user.email}</p>
                  </div>
                  <Link
                    href={getRoleHomePath(user.role)}
                    onClick={() => setProfileOpen(false)}
                    className="mt-1 flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm hover:bg-slate-100"
                  >
                    <LayoutDashboard className="h-4 w-4 text-electric-blue" />
                    My Dashboard
                  </Link>
                  {user.role === 'CUSTOMER' && (
                    <>
                      <Link
                        href="/customer/book-shipment"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm hover:bg-slate-100"
                      >
                        <Package className="h-4 w-4 text-emerald-text" />
                        Book Shipment
                      </Link>
                      <Link
                        href="/track"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm hover:bg-slate-100"
                      >
                        <MapPin className="h-4 w-4 text-signal-orange" />
                        Track Shipment
                      </Link>
                    </>
                  )}
                  <Link
                    href={`${getRoleHomePath(user.role).replace('/dashboard', '')}/profile`}
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm hover:bg-slate-100"
                  >
                    <User className="h-4 w-4 text-muted" />
                    Account Settings
                  </Link>
                  <button
                    type="button"
                    onClick={() => void handleLogout()}
                    className="mt-1 flex w-full items-center gap-2.5 rounded-lg border-t border-border-subtle px-3 py-2 text-sm text-status-danger hover:bg-red-50"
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
                className="rounded-lg px-4 py-2 text-sm font-medium text-slate-200 transition-colors hover:bg-white/5 hover:text-white"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-electric-blue px-4.5 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-electric-blue-hover"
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
          className="rounded-lg p-2 text-slate-200 hover:bg-white/10 md:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {menuOpen && (
        <div className="border-t border-white/10 bg-orbit-navy px-4 py-4 md:hidden">
          <nav className="flex flex-col space-y-1" aria-label="Mobile navigation">
            {visibleNavLinks.map((link) => {
              const active =
                link.href === '/' ? pathname === '/' : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className={cn(
                    'rounded-lg px-3.5 py-2.5 text-sm font-medium',
                    active
                      ? 'bg-white/10 text-white'
                      : 'text-slate-200 hover:bg-white/10 hover:text-white',
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
          <div className="mt-4 border-t border-white/10 pt-4">
            {user ? (
              <div className="space-y-2.5">
                <div className="flex items-center gap-2.5 px-2">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-electric-blue font-mono text-xs font-bold text-white">
                    {getInitials(user.name)}
                  </span>
                  <div className="text-xs">
                    <p className="font-semibold text-white">{user.name}</p>
                    <p className="text-[10px] text-emerald-live">{ROLE_LABELS[user.role]}</p>
                  </div>
                </div>
                <Link
                  href={getRoleHomePath(user.role)}
                  onClick={() => setMenuOpen(false)}
                  className="block rounded-lg bg-electric-blue px-4 py-2.5 text-center text-sm font-semibold text-white"
                >
                  Open Dashboard
                </Link>
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  className="w-full rounded-lg border border-white/20 px-4 py-2 text-sm text-white hover:bg-white/5"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  href="/login"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg border border-white/20 px-4 py-2.5 text-center text-sm font-medium text-white"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg bg-electric-blue px-4 py-2.5 text-center text-sm font-semibold text-white"
                >
                  Book Shipment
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
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
        <div className="space-y-4">
          <FleetOrbitLogo variant="light" size="md" />
          <p className="text-sm leading-relaxed text-slate-400">
            Every load, in its right orbit. Commercial freight, express delivery, and verified
            door-to-door logistics connecting businesses across Bangladesh.
          </p>
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-emerald-live">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-live" />
            Nationwide Operations · BDT Billing
          </div>
        </div>

        <div>
          <h3 className="font-display text-xs font-semibold uppercase tracking-widest text-white">
            Services
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
            <li><Link href="/services" className="transition-colors hover:text-white">Standard Freight</Link></li>
            <li><Link href="/services#express" className="transition-colors hover:text-white">Express Priority</Link></li>
            <li><Link href="/services#warehousing" className="transition-colors hover:text-white">Warehousing &amp; Hubs</Link></li>
            <li><Link href="/services#fleet" className="transition-colors hover:text-white">Fleet Lineup</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-display text-xs font-semibold uppercase tracking-widest text-white">
            Company
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
            <li><Link href="/about" className="transition-colors hover:text-white">About Fleet Orbit</Link></li>
            <li><Link href="/pricing" className="transition-colors hover:text-white">Pricing &amp; Estimator</Link></li>
            <li><Link href="/contact" className="transition-colors hover:text-white">Contact Us</Link></li>
            <li><Link href="/privacy" className="transition-colors hover:text-white">Privacy Policy</Link></li>
            <li><Link href="/terms" className="transition-colors hover:text-white">Terms of Service</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-display text-xs font-semibold uppercase tracking-widest text-white">
            Operations Desk
          </h3>
          <ul className="mt-4 space-y-3 text-sm text-slate-400">
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-live" />
              <span>Tejgaon Industrial Area, Dhaka 1208, Bangladesh</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 shrink-0 text-emerald-live" />
              <span>+880 1700-000001</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 shrink-0 text-emerald-live" />
              <span>support@fleetorbit.com.bd</span>
            </li>
            <li className="pt-2">
              <Link
                href="/register"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-white hover:text-emerald-live"
              >
                Open a Business Account →
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-5 text-xs text-slate-400 sm:px-6 lg:px-8">
          <span>© 2026 Fleet Orbit Logistics Ltd. All rights reserved.</span>
          <span>Moving Bangladesh forward, safely and on schedule.</span>
        </div>
      </div>
    </footer>
  );
}
