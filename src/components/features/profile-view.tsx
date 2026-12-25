'use client';

import { useState } from 'react';
import { useAuth } from '@/components/providers/auth-provider';
import { Button, Card, Field, Input } from '@/components/ui/primitives';
import { PageHeader } from '@/components/ui/telemetry';
import { useToast } from '@/components/ui/toast';
import { apiRequest } from '@/lib/api-client';
import { ROLE_LABELS } from '@/types/domain';

export function ProfileView() {
  const { user, refreshUser } = useAuth();
  const { pushToast } = useToast();
  const [name, setName] = useState(user?.name ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    try {
      await apiRequest(`/users/${user.id}`, {
        method: 'PATCH',
        body: { name, phone: phone || null },
      });
      await refreshUser();
      pushToast({ variant: 'success', title: 'Profile updated' });
    } catch (error) {
      pushToast({ variant: 'error', title: 'Update failed', description: error instanceof Error ? error.message : 'Error' });
    }
  }

  async function updatePassword(e: React.FormEvent) {
    e.preventDefault();
    try {
      await apiRequest('/auth/change-password', {
        method: 'POST',
        body: { currentPassword, newPassword },
      });
      setCurrentPassword('');
      setNewPassword('');
      pushToast({ variant: 'success', title: 'Password changed — please sign in again' });
    } catch (error) {
      pushToast({ variant: 'error', title: 'Password change failed', description: error instanceof Error ? error.message : 'Error' });
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="My Profile" description={user ? `${ROLE_LABELS[user.role]} · ${user.email}` : undefined} />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="mb-4 font-display text-base font-semibold text-orbit-navy">Account Details</h2>
          <form onSubmit={(e) => void saveProfile(e)} className="space-y-4">
            <Field label="Name"><Input value={name} onChange={(e) => setName(e.target.value)} required /></Field>
            <Field label="Phone"><Input value={phone} onChange={(e) => setPhone(e.target.value)} /></Field>
            <Button type="submit">Save Changes</Button>
          </form>
        </Card>
        <Card>
          <h2 className="mb-4 font-display text-base font-semibold text-orbit-navy">Change Password</h2>
          <form onSubmit={(e) => void updatePassword(e)} className="space-y-4">
            <Field label="Current password"><Input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required /></Field>
            <Field label="New password"><Input type="password" minLength={8} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required /></Field>
            <Button type="submit" variant="secondary">Update Password</Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
