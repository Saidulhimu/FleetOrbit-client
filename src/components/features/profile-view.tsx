'use client';

import { useEffect, useState } from 'react';
import { Check, Eye, EyeOff, Mail, ShieldCheck, User, X } from 'lucide-react';
import { useAuth } from '@/components/providers/auth-provider';
import { Button, Card, Field, Input } from '@/components/ui/primitives';
import { PageHeader } from '@/components/ui/telemetry';
import { useToast } from '@/components/ui/toast';
import { apiRequest } from '@/lib/api-client';
import { getErrorMessage } from '@/lib/errors';
import { ROLE_LABELS } from '@/types/domain';

function getInitials(name: string): string {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('') || 'U'
  );
}

export function ProfileView() {
  const { user, refreshUser } = useAuth();
  const { pushToast } = useToast();

  const [name, setName] = useState(user?.name ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setPhone(user.phone ?? '');
    }
  }, [user]);

  const hasMinLength = newPassword.length >= 8;
  const hasConfirmInput = confirmPassword.length > 0;
  const passwordsMatch = newPassword === confirmPassword && hasConfirmInput;
  const passwordMismatch = hasConfirmInput && newPassword !== confirmPassword;

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setSavingProfile(true);
    try {
      await apiRequest(`/users/${user.id}`, {
        method: 'PATCH',
        body: { name: name.trim(), phone: phone.trim() || null },
      });
      await refreshUser();
      pushToast({ variant: 'success', title: 'Profile updated' });
    } catch (error) {
      pushToast({
        variant: 'error',
        title: 'Update failed',
        description: getErrorMessage(error),
      });
    } finally {
      setSavingProfile(false);
    }
  }

  async function updatePassword(e: React.FormEvent) {
    e.preventDefault();
    if (!hasMinLength) {
      pushToast({
        variant: 'error',
        title: 'Password too short',
        description: 'New password must be at least 8 characters.',
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      pushToast({
        variant: 'error',
        title: 'Passwords do not match',
        description: 'Please re-enter the same new password in both fields.',
      });
      return;
    }

    setSavingPassword(true);
    try {
      await apiRequest('/auth/change-password', {
        method: 'POST',
        body: { currentPassword, newPassword },
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setShowCurrent(false);
      setShowNew(false);
      setShowConfirm(false);
      pushToast({
        variant: 'success',
        title: 'Password updated',
        description: 'Your session security has been refreshed. Please sign in again if prompted.',
      });
    } catch (error) {
      pushToast({
        variant: 'error',
        title: 'Password change failed',
        description: getErrorMessage(error),
      });
    } finally {
      setSavingPassword(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Profile"
        description="Manage your account information and password security."
      />

      {/* Profile Summary Header */}
      {user && (
        <Card className="flex flex-wrap items-center justify-between gap-4 p-5">
          <div className="flex items-center gap-4">
            <span className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-orbit-navy font-display text-lg font-bold text-white">
              {getInitials(user.name)}
            </span>
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-lg font-semibold text-orbit-navy">{user.name}</h2>
                <span className="rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-700">
                  {ROLE_LABELS[user.role]}
                </span>
              </div>
              <p className="inline-flex items-center gap-1.5 font-mono text-xs text-muted">
                <Mail className="h-3.5 w-3.5 text-slate-400" />
                {user.email}
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-text">
            <ShieldCheck className="h-3.5 w-3.5" />
            {user.isActive ? 'Active Account' : 'Inactive'}
          </span>
        </Card>
      )}

      {/* Two-Column Settings Forms */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Account Details */}
        <Card className="space-y-5">
          <div className="flex items-center gap-2 border-b border-border-subtle pb-3">
            <User className="h-4 w-4 text-slate-400" />
            <div>
              <h2 className="font-display text-sm font-semibold text-orbit-navy">
                Account Details
              </h2>
              <p className="text-[11px] text-muted">Update your display name and contact number.</p>
            </div>
          </div>

          <form onSubmit={(e) => void saveProfile(e)} className="space-y-4">
            <Field label="Email Address" hint="Sign-in email cannot be changed directly">
              <Input
                value={user?.email ?? ''}
                disabled
                className="bg-slate-50 font-mono text-xs text-slate-500"
              />
            </Field>

            <Field label="Full Name">
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="Your full name"
              />
            </Field>

            <Field label="Phone Number">
              <Input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+880 1XXX-XXXXXX"
              />
            </Field>

            <div className="pt-1">
              <Button type="submit" disabled={savingProfile}>
                {savingProfile ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </form>
        </Card>

        {/* Change Password */}
        <Card className="space-y-5">
          <div className="flex items-center gap-2 border-b border-border-subtle pb-3">
            <ShieldCheck className="h-4 w-4 text-slate-400" />
            <div>
              <h2 className="font-display text-sm font-semibold text-orbit-navy">
                Change Password
              </h2>
              <p className="text-[11px] text-muted">
                Use at least 8 characters to keep your account protected.
              </p>
            </div>
          </div>

          <form onSubmit={(e) => void updatePassword(e)} className="space-y-4">
            <div>
              <label
                htmlFor="profile-current-password"
                className="mb-1 block text-xs font-medium text-ink"
              >
                Current password
              </label>
              <div className="relative">
                <Input
                  id="profile-current-password"
                  type={showCurrent ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Enter current password"
                  className="pr-10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowCurrent((prev) => !prev)}
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 hover:text-orbit-navy"
                  aria-label={showCurrent ? 'Hide current password' : 'Show current password'}
                >
                  {showCurrent ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between">
                <label
                  htmlFor="profile-new-password"
                  className="text-xs font-medium text-ink"
                >
                  New password
                </label>
                {newPassword.length > 0 && (
                  <span
                    className={`text-[11px] font-medium ${
                      hasMinLength ? 'text-emerald-text' : 'text-status-warning'
                    }`}
                  >
                    {hasMinLength ? 'Minimum length met' : `${8 - newPassword.length} more chars`}
                  </span>
                )}
              </div>
              <div className="relative">
                <Input
                  id="profile-new-password"
                  type={showNew ? 'text' : 'password'}
                  autoComplete="new-password"
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Create a new password (min 8 characters)"
                  className="pr-10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowNew((prev) => !prev)}
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 hover:text-orbit-navy"
                  aria-label={showNew ? 'Hide new password' : 'Show new password'}
                >
                  {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="profile-confirm-password"
                className="mb-1 block text-xs font-medium text-ink"
              >
                Confirm new password
              </label>
              <div className="relative">
                <Input
                  id="profile-confirm-password"
                  type={showConfirm ? 'text' : 'password'}
                  autoComplete="new-password"
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className={`pr-10 ${
                    passwordMismatch
                      ? 'border-red-400 focus:border-red-500 focus:ring-red-500/15'
                      : passwordsMatch
                        ? 'border-emerald-400 focus:border-emerald-500 focus:ring-emerald-500/15'
                        : ''
                  }`}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((prev) => !prev)}
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 hover:text-orbit-navy"
                  aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                >
                  {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>

              {hasConfirmInput && (
                <p
                  role="status"
                  className={`mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium ${
                    passwordsMatch ? 'text-emerald-text' : 'text-status-danger'
                  }`}
                >
                  {passwordsMatch ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      Passwords match
                    </>
                  ) : (
                    <>
                      <X className="h-3.5 w-3.5" />
                      Passwords do not match
                    </>
                  )}
                </p>
              )}
            </div>

            <div className="pt-1">
              <Button
                type="submit"
                variant="secondary"
                disabled={savingPassword || !currentPassword || !hasMinLength || !passwordsMatch}
              >
                {savingPassword ? 'Updating...' : 'Update Password'}
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
