'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useAuth } from '@/components/providers/auth-provider';
import { Button, Card, Field, Input } from '@/components/ui/primitives';
import { apiRequest } from '@/lib/api-client';
import type { AuthUser } from '@/types/domain';

export default function RegisterPage() {
  const router = useRouter();
  const { setUser } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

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
      setError(err instanceof Error ? err.message : 'Unable to create account.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-4 py-12">
      <Card className="w-full max-w-md p-8">
        <Link href="/" className="font-display text-xl font-bold text-orbit-navy">
          Fleet Orbit
        </Link>
        <h1 className="mt-2 font-display text-2xl font-bold text-orbit-navy">
          Customer Registration
        </h1>
        <p className="mt-1 text-sm text-muted">
          Public registration creates Customer accounts only. Staff accounts are invited by Admin.
        </p>

        <form onSubmit={(e) => void handleSubmit(e)} className="mt-6 space-y-4">
          <Field label="Full name" htmlFor="reg-name">
            <Input id="reg-name" required value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
          <Field label="Email address" htmlFor="reg-email">
            <Input id="reg-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </Field>
          <Field label="Phone number (optional)" htmlFor="reg-phone">
            <Input id="reg-phone" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+8801..." />
          </Field>
          <Field label="Password" htmlFor="reg-password" hint="Minimum 8 characters">
            <Input id="reg-password" type="password" minLength={8} required value={password} onChange={(e) => setPassword(e.target.value)} />
          </Field>

          {error && (
            <p role="alert" className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-status-danger">
              {error}
            </p>
          )}

          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? 'Creating account...' : 'Create Customer Account'}
          </Button>
        </form>

        <p className="mt-6 text-center text-xs text-muted">
          Already registered?{' '}
          <Link href="/login" className="font-medium text-signal-orange hover:underline">
            Sign in
          </Link>
        </p>
      </Card>
    </div>
  );
}
