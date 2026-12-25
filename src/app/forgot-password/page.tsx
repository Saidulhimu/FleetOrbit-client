'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Button, Card, Field, Input } from '@/components/ui/primitives';
import { apiRequest } from '@/lib/api-client';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [devToken, setDevToken] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await apiRequest<{ message: string; devToken?: string }>('/auth/forgot-password', {
        method: 'POST',
        body: { email },
      });
      setMessage(res.data.message);
      setDevToken(res.data.devToken ?? null);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-4 py-12">
      <Card className="w-full max-w-md p-8">
        <h1 className="font-display text-2xl font-bold text-orbit-navy">Forgot password</h1>
        <p className="mt-1 text-sm text-muted">Request a single-use expiring password reset token.</p>
        <form onSubmit={(e) => void handleSubmit(e)} className="mt-6 space-y-4">
          <Field label="Email address" htmlFor="fp-email">
            <Input id="fp-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </Field>
          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? 'Sending...' : 'Request Reset Link'}
          </Button>
        </form>
        {message && <p className="mt-4 text-xs text-status-success">{message}</p>}
        {devToken && (
          <p className="mt-2 break-all rounded bg-amber-50 p-2 font-mono text-[11px] text-status-warning">
            Dev token: {devToken}
          </p>
        )}
        <Link href="/login" className="mt-6 block text-center text-xs text-signal-orange hover:underline">
          Back to sign in
        </Link>
      </Card>
    </div>
  );
}
