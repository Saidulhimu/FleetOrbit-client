'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { useAuth } from '@/components/providers/auth-provider';
import { FleetOrbitLogo } from '@/components/ui/brand-logo';
import { Button, Card, Field, Input } from '@/components/ui/primitives';
import { apiRequest } from '@/lib/api-client';
import { getErrorMessage } from '@/lib/errors';
import { getRoleHomePath, type AuthUser } from '@/types/domain';

function AcceptInviteForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setUser } = useAuth();
  const [token, setToken] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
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
    setSubmitting(true);
    try {
      const res = await apiRequest<{ user: AuthUser }>('/auth/invitations/accept', {
        method: 'POST',
        body: { token: token.trim(), phone: phone.trim() || undefined, password },
      });
      setUser(res.data.user);
      router.replace(getRoleHomePath(res.data.user.role));
    } catch (err) {
      setError(getErrorMessage(err, 'Invalid or expired invitation token.'));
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
        <h1 className="font-display text-2xl font-bold text-orbit-navy">Accept Staff Invitation</h1>
        <p className="mt-1 text-sm text-muted">
          Set your password to activate your Fleet Orbit staff account.
        </p>
        <form onSubmit={(e) => void handleSubmit(e)} className="mt-6 space-y-4">
          <Field
            label="Invitation token"
            htmlFor="inv-token"
            hint={token ? 'Auto-filled from your invite link' : 'Paste the token from your invitation email'}
          >
            <Input
              id="inv-token"
              required
              value={token}
              onChange={(e) => setToken(e.target.value)}
              className="font-mono text-xs"
            />
          </Field>
          <Field label="Phone (optional)" htmlFor="inv-phone">
            <Input
              id="inv-phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+880 1XXX-XXXXXX"
            />
          </Field>
          <Field label="Set password" htmlFor="inv-pass" hint="Minimum 8 characters">
            <Input
              id="inv-pass"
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
          <Button type="submit" size="lg" className="w-full" disabled={submitting}>
            {submitting ? 'Activating Account...' : 'Activate Account'}
          </Button>
        </form>
        <Link href="/login" className="mt-5 block text-center text-xs text-muted hover:text-ink hover:underline">
          Already activated? Sign in
        </Link>
      </Card>
    </div>
  );
}

export default function AcceptInvitePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-canvas text-sm text-muted">
          Loading invitation...
        </div>
      }
    >
      <AcceptInviteForm />
    </Suspense>
  );
}
