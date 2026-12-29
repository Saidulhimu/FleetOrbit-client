'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useState } from 'react';
import { ArrowRight, Eye, EyeOff, Lock, Mail, Phone, User } from 'lucide-react';
import { AuthShell } from '@/components/auth/auth-shell';
import { GoogleSignInButton } from '@/components/auth/google-sign-in-button';
import { useAuth } from '@/components/providers/auth-provider';
import { Button, Input } from '@/components/ui/primitives';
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
    <AuthShell
      mode="register"
      title="Create your account"
      subtitle="Start shipping with locked BDT quotes across Bangladesh."
      bannerImage="/images/service-linehaul.webp"
      bannerAlt="Fleet Orbit commercial freight trucks at a modern port terminal"
      bannerBadge="Customer Account"
      bannerHeadline="Fast booking. Clear rates. Verified delivery."
      corridorLabel="8 Division Hubs Active"
      corridorMeta="COD & SSLCommerz Online Billing"
    >
      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-2.5">
        <div className="grid gap-2.5 sm:grid-cols-2">
          <div>
            <label htmlFor="reg-name" className="mb-1 block text-xs font-medium text-orbit-navy">
              Full name
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <Input
                id="reg-name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-9.5 rounded-lg bg-slate-50/80 pl-8.5 text-sm focus:bg-white"
                placeholder="Mahmudul Hasan"
              />
            </div>
          </div>

          <div>
            <label htmlFor="reg-phone" className="mb-1 block text-xs font-medium text-orbit-navy">
              Phone (optional)
            </label>
            <div className="relative">
              <Phone className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <Input
                id="reg-phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="h-9.5 rounded-lg bg-slate-50/80 pl-8.5 text-sm focus:bg-white"
                placeholder="+880 1XXX-XXXXXX"
              />
            </div>
          </div>
        </div>

        <div>
          <label htmlFor="reg-email" className="mb-1 block text-xs font-medium text-orbit-navy">
            Email address
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <Input
              id="reg-email"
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
            <label htmlFor="reg-password" className="text-xs font-medium text-orbit-navy">
              Password
            </label>
            <span className="text-[10px] text-slate-400">Min 8 characters</span>
          </div>
          <div className="relative">
            <Lock className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <Input
              id="reg-password"
              type={showPassword ? 'text' : 'password'}
              minLength={8}
              required
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-9.5 rounded-lg bg-slate-50/80 pr-9 pl-8.5 text-sm focus:bg-white"
              placeholder="Create a strong password"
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
          {submitting ? 'Creating account...' : 'Create Account'}
          {!submitting && <ArrowRight className="h-3.5 w-3.5" />}
        </Button>

        <GoogleSignInButton
          mode="signup"
          onSuccess={handleGoogleSuccess}
          onError={handleGoogleError}
        />

        <p className="text-center text-[10px] text-muted">
          By signing up, you agree to our{' '}
          <Link href="/terms" className="font-medium text-orbit-navy hover:underline">
            Terms
          </Link>{' '}
          &amp;{' '}
          <Link href="/privacy" className="font-medium text-orbit-navy hover:underline">
            Privacy Policy
          </Link>
          .
        </p>
      </form>
    </AuthShell>
  );
}
