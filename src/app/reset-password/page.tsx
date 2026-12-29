'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { FleetOrbitLogo } from '@/components/ui/brand-logo';
import { Button, Card, Field, Input } from '@/components/ui/primitives';
import { apiRequest } from '@/lib/api-client';
import { getErrorMessage } from '@/lib/errors';

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const [token, setToken] = useState('');
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const queryToken = searchParams.get('token');
    if (queryToken) {
      setToken(queryToken);
    }
  }, [searchParams]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setStatus(null);
    setSubmitting(true);
    try {
      const res = await apiRequest<{ message: string }>('/auth/reset-password', {
        method: 'POST',
        body: { token: token.trim(), password },
      });
      setStatus(res.data.message);
      setPassword('');
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to reset password.'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-4 py-12">
      <Link href="/" className="mb-6">
        <FleetOrbitLogo variant="dark" size="md" />
      </Link>
      <Card className="w-full max-w-md rounded-2xl p-8 shadow-sm">
        <h1 className="font-display text-2xl font-bold text-orbit-navy">Reset password</h1>
        <p className="mt-1 text-sm text-muted">
          Choose a new strong password for your Fleet Orbit account.
        </p>
        <form onSubmit={(e) => void handleSubmit(e)} className="mt-6 space-y-4">
          <Field
            label="Reset token"
            htmlFor="rp-token"
            hint={token ? 'Auto-filled from your reset link' : 'Paste the token from your reset email'}
          >
            <Input
              id="rp-token"
              required
              value={token}
              onChange={(e) => setToken(e.target.value)}
              className="font-mono text-xs"
            />
          </Field>
          <Field label="New password" htmlFor="rp-pass" hint="Minimum 8 characters">
            <Input
              id="rp-pass"
              type="password"
              minLength={8}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </Field>
          {error && (
            <p
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-status-danger"
            >
              {error}
            </p>
          )}
          {status && (
            <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-text">
              {status}
            </p>
          )}
          <Button type="submit" size="lg" className="w-full" disabled={submitting}>
            {submitting ? 'Updating...' : 'Reset Password'}
          </Button>
        </form>
        <Link href="/login" className="mt-6 block text-center text-xs font-semibold text-electric-blue hover:underline">
          Back to sign in
        </Link>
      </Card>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-canvas text-sm text-muted">
          Loading...
        </div>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}
