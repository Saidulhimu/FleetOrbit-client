'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { ChevronDown, Eye, EyeOff } from 'lucide-react';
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
  const demoRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (user && !submitting) {
      const returnTo = searchParams.get('returnTo');
      router.replace(
        isAllowedReturnPathForRole(returnTo, user.role) ? returnTo : getRoleHomePath(user.role),
      );
    }
  }, [user, submitting, router, searchParams]);

  useEffect(() => {
    if (!showDemo) return;
    function onClickOutside(event: MouseEvent) {
      if (demoRef.current && !demoRef.current.contains(event.target as Node)) {
        setShowDemo(false);
      }
    }
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, [showDemo]);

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

  const devFillMenu = SHOW_LOCAL_DEMO ? (
    <div ref={demoRef} className="relative">
      <button
        type="button"
        onClick={() => setShowDemo((prev) => !prev)}
        className="inline-flex items-center gap-1 rounded-md border border-dashed border-slate-300 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600 transition-colors hover:border-slate-400 hover:text-orbit-navy"
      >
        Dev Fill
        <ChevronDown className={`h-3 w-3 transition-transform ${showDemo ? 'rotate-180' : ''}`} />
      </button>
      {showDemo && (
        <div className="absolute top-full right-0 z-30 mt-1.5 w-44 rounded-lg border border-slate-200 bg-white py-1 shadow-lg">
          <p className="border-b border-slate-100 px-3 py-1 text-[10px] font-medium text-slate-400">
            Local demo accounts
          </p>
          {DEMO_ACCOUNTS.map((acc) => (
            <button
              key={acc.email}
              type="button"
              onClick={() => {
                setEmail(acc.email);
                setPassword('FleetOrbit#2026');
                setShowDemo(false);
              }}
              className="block w-full px-3 py-1.5 text-left text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-orbit-navy"
            >
              {acc.role}
            </button>
          ))}
        </div>
      )}
    </div>
  ) : undefined;

  return (
    <AuthShell
      mode="login"
      title="Welcome back"
      subtitle="Enter your details to access your account."
      bannerImage="/images/hero-dispatch.webp"
      bannerAlt="Fleet Orbit Dhaka dispatch command center"
      bannerHeadline="Every load, in its right orbit."
      bannerNote="Scheduled freight, live milestone tracking, and verified proof-of-delivery across 64 districts."
      topBarExtra={devFillMenu}
      footer={
        <>
          Don&apos;t have an account?{' '}
          <Link href="/register" className="font-semibold text-orbit-navy hover:underline">
            Create one
          </Link>
        </>
      }
    >
      <form onSubmit={(e) => void handleSubmit(e)} className="flex flex-1 flex-col">
        <div className="space-y-3">
          <div>
            <label htmlFor="login-email" className="mb-1 block text-xs font-medium text-slate-700">
              Email address
            </label>
            <Input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-9 rounded-md border-slate-300 bg-white px-3 text-sm focus:border-orbit-navy focus:ring-orbit-navy/10"
              placeholder="you@company.com"
            />
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <label htmlFor="login-password" className="text-xs font-medium text-slate-700">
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
              <Input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-9 rounded-md border-slate-300 bg-white px-3 pr-9 text-sm focus:border-orbit-navy focus:ring-orbit-navy/10"
                placeholder="Enter your password"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute inset-y-0 right-0 flex items-center px-2.5 text-slate-400 hover:text-slate-700"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-md border border-red-200 bg-red-50 px-3 py-1.5 text-[11px] font-medium text-status-danger"
            >
              {error}
            </p>
          )}
        </div>

        <div className="mt-auto pt-4">
          <Button
            type="submit"
            className="h-10 w-full rounded-md bg-orbit-navy text-sm font-semibold text-white hover:bg-[#142c52]"
            disabled={submitting}
          >
            {submitting ? 'Signing in...' : 'Sign In'}
          </Button>

          <GoogleSignInButton
            mode="signin"
            onSuccess={handleGoogleSuccess}
            onError={handleGoogleError}
          />
        </div>
      </form>
    </AuthShell>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#f4f6f9] text-sm text-slate-500">
          Loading...
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
