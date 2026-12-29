'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useCallback, useEffect, useState } from 'react';
import { ArrowRight, ChevronDown, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { AuthShell } from '@/components/auth/auth-shell';
import { GoogleSignInButton } from '@/components/auth/google-sign-in-button';
import { useAuth } from '@/components/providers/auth-provider';
import { Button, Input } from '@/components/ui/primitives';
import { publicEnv } from '@/config/env';
import { apiRequest } from '@/lib/api-client';
import { getErrorMessage } from '@/lib/errors';
import { isAllowedReturnPathForRole } from '@/lib/utils';
import { getRoleHomePath, type AuthUser } from '@/types/domain';

const SHOW_LOCAL_DEMO = publicEnv.showLocalDemo;

const DEMO_ACCOUNTS = [
  { role: 'Admin', email: 'admin@fleetorbit.local' },
  { role: 'Dispatcher', email: 'dispatcher@fleetorbit.local' },
  { role: 'Fleet Mgr', email: 'fleet@fleetorbit.local' },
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
    if (user && !submitting) {
      const returnTo = searchParams.get('returnTo');
      router.replace(
        isAllowedReturnPathForRole(returnTo, user.role) ? returnTo : getRoleHomePath(user.role),
      );
    }
  }, [user, submitting, router, searchParams]);

  const handleGoogleSuccess = useCallback(
    (signedInUser: AuthUser) => {
      setError(null);
      setUser(signedInUser);
      const returnTo = searchParams.get('returnTo');
      router.replace(
        isAllowedReturnPathForRole(returnTo, signedInUser.role)
          ? returnTo
          : getRoleHomePath(signedInUser.role),
      );
    },
    [router, searchParams, setUser],
  );

  const handleGoogleError = useCallback((message: string) => {
    setError(message);
  }, []);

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
      router.replace(
        isAllowedReturnPathForRole(returnTo, res.data.user.role)
          ? returnTo
          : getRoleHomePath(res.data.user.role),
      );
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to sign in. Please check your details.'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthShell
      mode="login"
      title="Welcome back"
      subtitle="Sign in with email or continue with Google."
      bannerImage="/images/hero-dispatch.webp"
      bannerAlt="Fleet Orbit Bangladesh dispatch network map"
      bannerBadge="Live Network"
      bannerHeadline="Every load, in its right orbit."
      corridorLabel="Dhaka HQ → Chattogram Port"
      corridorMeta="12 Daily Express & Linehaul Runs"
      footerExtra={
        SHOW_LOCAL_DEMO ? (
          <div className="mx-auto max-w-md rounded-xl border border-dashed border-slate-300 bg-white/80 backdrop-blur-sm">
            <button
              type="button"
              onClick={() => setShowDemo((prev) => !prev)}
              className="flex w-full items-center justify-between px-3.5 py-2 text-[11px] font-semibold text-orbit-navy"
            >
              <span>Development Quick Fill (Local Only)</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${showDemo ? 'rotate-180' : ''}`}
              />
            </button>
            {showDemo && (
              <div className="grid grid-cols-3 gap-1.5 border-t border-slate-200 px-3 py-2.5 sm:grid-cols-5">
                {DEMO_ACCOUNTS.map((acc) => (
                  <button
                    key={acc.email}
                    type="button"
                    onClick={() => {
                      setEmail(acc.email);
                      setPassword('FleetOrbit#2026');
                    }}
                    className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-center text-[10px] font-semibold text-orbit-navy transition-colors hover:border-electric-blue hover:bg-blue-50"
                  >
                    {acc.role}
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : undefined
      }
    >
      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-3">
        <div>
          <label htmlFor="login-email" className="mb-1 block text-xs font-medium text-orbit-navy">
            Email address
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <Input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-9.5 rounded-lg bg-slate-50/80 pl-8.5 text-sm focus:bg-white"
              placeholder="you@company.com"
            />
          </div>
        </div>

        <div>
          <div className="mb-1 flex items-center justify-between">
            <label htmlFor="login-password" className="text-xs font-medium text-orbit-navy">
              Password
            </label>
            <Link
              href="/forgot-password"
              className="text-[11px] font-medium text-electric-blue hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Lock className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <Input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-9.5 rounded-lg bg-slate-50/80 pr-9 pl-8.5 text-sm focus:bg-white"
              placeholder="Enter your password"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute inset-y-0 right-0 flex items-center px-2.5 text-slate-400 hover:text-orbit-navy"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[11px] font-medium text-status-danger"
          >
            {error}
          </p>
        )}

        <Button
          type="submit"
          className="h-10 w-full rounded-lg bg-gradient-to-r from-electric-blue to-[#1d4ed8] text-sm font-semibold shadow-sm shadow-blue-600/25 hover:from-[#1d4ed8] hover:to-[#1e40af]"
          disabled={submitting}
        >
          {submitting ? 'Signing in...' : 'Sign In'}
          {!submitting && <ArrowRight className="h-3.5 w-3.5" />}
        </Button>

        <GoogleSignInButton
          mode="signin"
          onSuccess={handleGoogleSuccess}
          onError={handleGoogleError}
        />

        <p className="text-center text-[11px] text-muted">
          New to Fleet Orbit?{' '}
          <Link href="/register" className="font-semibold text-electric-blue hover:underline">
            Create an account
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#eef3f9] text-sm text-muted">
          Loading...
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
