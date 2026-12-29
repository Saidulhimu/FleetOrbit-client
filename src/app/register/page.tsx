'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useState } from 'react';
import { ArrowRight, CheckCircle2, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { GoogleSignInButton } from '@/components/auth/google-sign-in-button';
import { useAuth } from '@/components/providers/auth-provider';
import { FleetOrbitLogo } from '@/components/ui/brand-logo';
import { Button, Field, Input } from '@/components/ui/primitives';
import { apiRequest } from '@/lib/api-client';
import { getErrorMessage } from '@/lib/errors';
import { getRoleHomePath, type AuthUser } from '@/types/domain';

export default function RegisterPage() {
  const router = useRouter();
  const { setUser } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleGoogleSuccess = useCallback(
    (signedInUser: AuthUser) => {
      setError(null);
      setUser(signedInUser);
      router.replace(getRoleHomePath(signedInUser.role));
    },
    [router, setUser],
  );

  const handleGoogleError = useCallback((message: string) => {
    setError(message);
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await apiRequest<{ user: AuthUser }>('/auth/register', {
        method: 'POST',
        body: { name, email, phone: phone || undefined, password },
      });
      setUser(res.data.user);
      router.replace('/customer/dashboard');
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to create account.'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen bg-canvas">
      {/* Left Visual Split Banner */}
      <div className="relative hidden w-1/2 overflow-hidden bg-orbit-navy text-white lg:flex lg:flex-col lg:justify-between lg:p-12">
        <Image
          src="/images/auth-banner.webp"
          alt="Fleet Orbit twilight freight corridor"
          fill
          priority
          sizes="50vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#0B1B33]/92 via-[#0B1B33]/78 to-[#0B1B33]/55" />

        <div className="relative z-10">
          <Link href="/" aria-label="Fleet Orbit Home">
            <FleetOrbitLogo variant="light" size="lg" />
          </Link>
        </div>

        <div className="relative z-10 max-w-md space-y-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-emerald-live backdrop-blur-sm">
            <ShieldCheck className="h-3.5 w-3.5" />
            Ship With Confidence
          </span>
          <h2 className="font-display text-4xl font-bold leading-tight">
            Fast booking, clear pricing, verified delivery.
          </h2>
          <p className="text-sm leading-relaxed text-slate-300">
            Create your Fleet Orbit account in under a minute and start scheduling reliable
            deliveries across major hubs in Bangladesh.
          </p>
          <ul className="space-y-3 text-sm text-slate-200">
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-live" />
              Upfront, locked BDT quotes with zero hidden fees
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-live" />
              Pay online securely or choose Cash on Delivery
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-live" />
              Live milestone tracking &amp; digital delivery receipts
            </li>
          </ul>
        </div>

        <p className="relative z-10 text-xs text-slate-400">
          © 2026 Fleet Orbit Logistics Ltd. · Dhaka, Bangladesh
        </p>
      </div>

      {/* Right Signup Form */}
      <div className="flex flex-1 flex-col items-center justify-center px-4 py-12 sm:px-8">
        <div className="w-full max-w-md space-y-6">
          <div className="lg:hidden">
            <Link href="/">
              <FleetOrbitLogo variant="dark" size="md" />
            </Link>
          </div>

          <div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-orbit-navy">
              Create your account
            </h1>
            <p className="mt-1.5 text-sm text-muted">
              Start booking, tracking, and managing your shipments with Fleet Orbit.
            </p>
          </div>

          <form
            onSubmit={(e) => void handleSubmit(e)}
            className="space-y-4 rounded-2xl border border-border-subtle bg-surface p-6 shadow-sm sm:p-8"
          >
            <GoogleSignInButton
              mode="signup"
              onSuccess={handleGoogleSuccess}
              onError={handleGoogleError}
            />

            <Field label="Full name" htmlFor="reg-name">
              <Input
                id="reg-name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Mahmudul Hasan"
              />
            </Field>
            <Field label="Email address" htmlFor="reg-email">
              <Input
                id="reg-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
              />
            </Field>
            <Field label="Phone number (optional)" htmlFor="reg-phone">
              <Input
                id="reg-phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+880 1XXX-XXXXXX"
              />
            </Field>
            <Field label="Password" htmlFor="reg-password" hint="Minimum 8 characters">
              <div className="relative">
                <Input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  minLength={8}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pr-10"
                  placeholder="Create a strong password"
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
                className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-status-danger"
              >
                {error}
              </p>
            )}

            <Button type="submit" size="lg" className="w-full" disabled={submitting}>
              {submitting ? 'Creating account...' : 'Create Account'}
              {!submitting && <ArrowRight className="h-4 w-4" />}
            </Button>

            <p className="pt-2 text-center text-xs text-muted">
              Already have an account?{' '}
              <Link href="/login" className="font-semibold text-electric-blue hover:underline">
                Sign in
              </Link>
            </p>
          </form>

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
