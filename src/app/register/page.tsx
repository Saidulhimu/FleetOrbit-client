'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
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
      subtitle="Book shipments with locked BDT rates across Bangladesh."
      bannerImage="/images/service-linehaul.webp"
      bannerAlt="Fleet Orbit commercial freight trucks at a port terminal"
      bannerHeadline="Dependable freight for growing businesses."
      bannerNote="Transparent quotes, COD or online settlement, and digital proof of receipt on every delivery."
      footer={
        <>
          By creating an account, you agree to our{' '}
          <Link href="/terms" className="font-medium text-slate-700 hover:underline">
            Terms
          </Link>{' '}
          and{' '}
          <Link href="/privacy" className="font-medium text-slate-700 hover:underline">
            Privacy Policy
          </Link>
          .
        </>
      }
    >
      <form onSubmit={(e) => void handleSubmit(e)} className="flex flex-1 flex-col">
        <div className="space-y-2.5">
          <div className="grid gap-2.5 sm:grid-cols-2">
            <div>
              <label htmlFor="reg-name" className="mb-1 block text-xs font-medium text-slate-700">
                Full name
              </label>
              <Input
                id="reg-name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-9 rounded-md border-slate-300 bg-white px-3 text-sm focus:border-orbit-navy focus:ring-orbit-navy/10"
                placeholder="Mahmudul Hasan"
              />
            </div>

            <div>
              <label htmlFor="reg-phone" className="mb-1 block text-xs font-medium text-slate-700">
                Phone <span className="font-normal text-slate-400">(optional)</span>
              </label>
              <Input
                id="reg-phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="h-9 rounded-md border-slate-300 bg-white px-3 text-sm focus:border-orbit-navy focus:ring-orbit-navy/10"
                placeholder="+880 1XXX-XXXXXX"
              />
            </div>
          </div>

          <div>
            <label htmlFor="reg-email" className="mb-1 block text-xs font-medium text-slate-700">
              Email address
            </label>
            <Input
              id="reg-email"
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
              <label htmlFor="reg-password" className="text-xs font-medium text-slate-700">
                Password
              </label>
              <span className="text-[11px] text-slate-400">Min 8 characters</span>
            </div>
            <div className="relative">
              <Input
                id="reg-password"
                type={showPassword ? 'text' : 'password'}
                minLength={8}
                required
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-9 rounded-md border-slate-300 bg-white px-3 pr-9 text-sm focus:border-orbit-navy focus:ring-orbit-navy/10"
                placeholder="Create a password"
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
            {submitting ? 'Creating account...' : 'Create Account'}
          </Button>

          <GoogleSignInButton
            mode="signup"
            onSuccess={handleGoogleSuccess}
            onError={handleGoogleError}
          />
        </div>
      </form>
    </AuthShell>
  );
}
