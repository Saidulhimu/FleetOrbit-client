'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Button, Card, Field, Input } from '@/components/ui/primitives';
import { apiRequest } from '@/lib/api-client';

export default function ResetPasswordPage() {
  const [token, setToken] = useState('');
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setStatus(null);
    try {
      const res = await apiRequest<{ message: string }>('/auth/reset-password', {
        method: 'POST',
        body: { token, password },
      });
      setStatus(res.data.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reset password.');
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-4 py-12">
      <Card className="w-full max-w-md p-8">
        <h1 className="font-display text-2xl font-bold text-orbit-navy">Reset password</h1>
        <form onSubmit={(e) => void handleSubmit(e)} className="mt-6 space-y-4">
          <Field label="Reset token" htmlFor="rp-token">
            <Input id="rp-token" required value={token} onChange={(e) => setToken(e.target.value)} className="font-mono" />
          </Field>
          <Field label="New password" htmlFor="rp-pass">
            <Input id="rp-pass" type="password" minLength={8} required value={password} onChange={(e) => setPassword(e.target.value)} />
          </Field>
          {error && <p className="text-xs text-status-danger">{error}</p>}
          {status && <p className="text-xs text-status-success">{status}</p>}
          <Button type="submit" className="w-full">Reset Password</Button>
        </form>
        <Link href="/login" className="mt-6 block text-center text-xs text-signal-orange hover:underline">
          Back to sign in
        </Link>
      </Card>
    </div>
  );
}
