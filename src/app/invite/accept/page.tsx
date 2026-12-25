'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useAuth } from '@/components/providers/auth-provider';
import { Button, Card, Field, Input } from '@/components/ui/primitives';
import { apiRequest } from '@/lib/api-client';
import { getRoleHomePath, type AuthUser } from '@/types/domain';

export default function AcceptInvitePage() {
  const router = useRouter();
  const { setUser } = useAuth();
  const [token, setToken] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      const res = await apiRequest<{ user: AuthUser }>('/auth/invitations/accept', {
        method: 'POST',
        body: { token, phone: phone || undefined, password },
      });
      setUser(res.data.user);
      router.replace(getRoleHomePath(res.data.user.role));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid invitation token.');
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-4 py-12">
      <Card className="w-full max-w-md p-8">
        <h1 className="font-display text-2xl font-bold text-orbit-navy">Accept Staff Invitation</h1>
        <p className="mt-1 text-sm text-muted">Set your password to activate your staff account.</p>
        <form onSubmit={(e) => void handleSubmit(e)} className="mt-6 space-y-4">
          <Field label="Invitation token" htmlFor="inv-token">
            <Input id="inv-token" required value={token} onChange={(e) => setToken(e.target.value)} className="font-mono" />
          </Field>
          <Field label="Phone (optional)" htmlFor="inv-phone">
            <Input id="inv-phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
          </Field>
          <Field label="Set password" htmlFor="inv-pass">
            <Input id="inv-pass" type="password" minLength={8} required value={password} onChange={(e) => setPassword(e.target.value)} />
          </Field>
          {error && <p className="text-xs text-status-danger">{error}</p>}
          <Button type="submit" className="w-full">Activate Account</Button>
        </form>
      </Card>
    </div>
  );
}
