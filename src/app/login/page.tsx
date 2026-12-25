'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { useAuth } from '@/components/providers/auth-provider';
import { Button, Card, Field, Input } from '@/components/ui/primitives';
import { apiRequest } from '@/lib/api-client';
import { isValidInternalPath } from '@/lib/utils';
import { getRoleHomePath, type AuthUser } from '@/types/domain';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, setUser } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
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
    <Card className="w-full max-w-md p-8">
      <div className="mb-6">
        <Link href="/" className="font-display text-xl font-bold text-orbit-navy">
          Fleet Orbit
        </Link>
        <h1 className="mt-2 font-display text-2xl font-bold text-orbit-navy">Sign in</h1>
        <p className="mt-1 text-sm text-muted">Access your role-scoped operations workspace.</p>
      </div>

      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        <Field label="Email address" htmlFor="login-email">
          <Input
            id="login-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
        </Field>
        <Field label="Password" htmlFor="login-password">
          <Input
            id="login-password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </Field>

        {error && (
          <p role="alert" className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-status-danger">
            {error}
          </p>
        )}

        <Button type="submit" className="w-full" disabled={submitting}>
          {submitting ? 'Signing in...' : 'Sign In'}
        </Button>
      </form>

      <div className="mt-6 flex items-center justify-between text-xs text-muted">
        <Link href="/forgot-password" className="hover:text-ink hover:underline">
          Forgot password?
        </Link>
        <Link href="/register" className="font-medium text-signal-orange hover:underline">
          Create customer account
        </Link>
      </div>
    </Card>
  );
}

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-4 py-12">
      <Suspense fallback={<div className="text-sm text-muted">Loading...</div>}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
