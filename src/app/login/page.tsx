'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Eye,
  EyeOff,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '@/components/providers/auth-provider';
import { FleetOrbitLogo } from '@/components/ui/brand-logo';
import { Button, Field, Input } from '@/components/ui/primitives';
import { apiRequest } from '@/lib/api-client';
import { isValidInternalPath } from '@/lib/utils';
import { getRoleHomePath, type AuthUser } from '@/types/domain';

const DEMO_ACCOUNTS = [
  { role: 'Admin', email: 'admin@fleetorbit.local' },
  { role: 'Dispatcher', email: 'dispatcher@fleetorbit.local' },
  { role: 'Fleet Manager', email: 'fleet@fleetorbit.local' },
  { role: 'Driver', email: 'driver1@fleetorbit.local' },
  { role: 'Customer', email: 'customer@fleetorbit.local' },
];

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, setUser } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showDemo, setShowDemo] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      router.replace(getRoleHomePath(user.role));
    }
  }, [user, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await apiRequest<{ user: AuthUser }>('/auth/login', {
        method: 'POST',
        body: { email, password },
      });
      setUser(res.data.user);
      const returnTo = searchParams.get('returnTo');
      router.replace(isValidInternalPath(returnTo) ? returnTo : getRoleHomePath(res.data.user.role));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen bg-canvas">
      {/* Left Visual Split Banner */}
      <div className="relative hidden w-1/2 overflow-hidden bg-orbit-navy text-white lg:flex lg:flex-col lg:justify-between lg:p-12">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/auth-banner.jpg"
          alt="Fleet Orbit twilight highway logistics network"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#0B1B33]/92 via-[#0B1B33]/75 to-[#0B1B33]/55" />

        <div className="relative z-10">
          <Link href="/">
            <FleetOrbitLogo variant="light" size="lg" />
          </Link>
        </div>

        <div className="relative z-10 max-w-md space-y-6">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 font-mono text-xs text-orbit-accent backdrop-blur-sm">
            <ShieldCheck className="h-3.5 w-3.5" />
            5-Role RBAC Control Room
          </span>
          <h2 className="font-display text-4xl font-bold leading-tight">
            Every load, in its right orbit.
          </h2>
          <p className="text-sm leading-relaxed text-slate-300">
            Securely access dispatch planning, real-time fleet health, driver proof-of-delivery,
            and customer shipment tracking from one unified operations platform.
          </p>
          <ul className="space-y-2.5 text-sm text-slate-200">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-teal-400" />
              HttpOnly cookie sessions with rotating refresh tokens
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-teal-400" />
              PostgreSQL-enforced capacity &amp; single-trip uniqueness
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-teal-400" />
              Audited state transitions &amp; BDT paisa precision
            </li>
          </ul>
        </div>

        <p className="relative z-10 font-mono text-xs text-slate-400">
          © 2026 Fleet Orbit · Single-company logistics platform
        </p>
      </div>

      {/* Right Auth Form */}
      <div className="flex flex-1 flex-col items-center justify-center px-4 py-12 sm:px-8">
        <div className="w-full max-w-md space-y-6">
          <div className="lg:hidden">
            <Link href="/">
              <FleetOrbitLogo variant="dark" size="md" />
            </Link>
          </div>

          <div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-orbit-navy">
              Welcome back
            </h1>
            <p className="mt-1.5 text-sm text-muted">
              Sign in to access your role-scoped Fleet Orbit workspace.
            </p>
          </div>

          <form
            onSubmit={(e) => void handleSubmit(e)}
            className="space-y-4 rounded-xl border border-border-subtle bg-surface p-6 shadow-sm sm:p-7"
          >
            <Field label="Email address" htmlFor="login-email">
              <Input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@fleetorbit.local"
              />
            </Field>

            <Field label="Password" htmlFor="login-password">
              <div className="relative">
                <Input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-muted hover:text-ink"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </Field>

            {error && (
              <p
                role="alert"
                className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-status-danger"
              >
                {error}
              </p>
            )}

            <Button type="submit" size="lg" className="w-full" disabled={submitting}>
              <Lock className="h-4 w-4" />
              {submitting ? 'Signing in...' : 'Sign In'}
              {!submitting && <ArrowRight className="h-4 w-4" />}
            </Button>

            <div className="flex items-center justify-between pt-1 text-xs text-muted">
              <Link href="/forgot-password" className="hover:text-ink hover:underline">
                Forgot password?
              </Link>
              <Link href="/register" className="font-semibold text-signal-orange hover:underline">
                Create customer account
              </Link>
            </div>
          </form>

          {/* Expandable local demo helper */}
          <div className="rounded-xl border border-dashed border-border-subtle bg-surface/70">
            <button
              type="button"
              onClick={() => setShowDemo((prev) => !prev)}
              className="flex w-full items-center justify-between px-4 py-3 text-xs font-semibold text-orbit-navy"
            >
              <span>Local Demo Accounts (Quick Fill)</span>
              <ChevronDown className={`h-4 w-4 transition-transform ${showDemo ? 'rotate-180' : ''}`} />
            </button>
            {showDemo && (
              <div className="border-t border-border-subtle px-4 py-3 space-y-2">
                <p className="text-[11px] text-muted">
                  Click any role below to fill email (demo password: <code>FleetOrbit#2026</code>):
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {DEMO_ACCOUNTS.map((acc) => (
                    <button
                      key={acc.email}
                      type="button"
                      onClick={() => {
                        setEmail(acc.email);
                        setPassword('FleetOrbit#2026');
                      }}
                      className="rounded-md border border-border-subtle bg-canvas px-2.5 py-1.5 text-left text-xs hover:border-signal-orange hover:bg-orange-50"
                    >
                      <span className="block font-semibold text-orbit-navy">{acc.role}</span>
                      <span className="block truncate font-mono text-[10px] text-muted">{acc.email}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <p className="text-center text-xs text-muted">
            <Link href="/" className="hover:text-ink hover:underline">
              ← Back to Fleet Orbit Home
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-canvas text-sm text-muted">Loading...</div>}>
      <LoginForm />
    </Suspense>
  );
}
