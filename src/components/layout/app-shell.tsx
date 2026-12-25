'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Bell, LogOut, Menu, X } from 'lucide-react';
import { ROLE_NAVIGATION } from '@/config/navigation';
import { apiRequest } from '@/lib/api-client';
import { useAuth } from '@/components/providers/auth-provider';
import { PageSkeleton, UnauthorizedState } from '@/components/ui/states';
import { OrbitAiDrawer } from '@/components/ui/orbit-ai-drawer';
import { getRoleHomePath, ROLE_LABELS, type NotificationRecord, type Role } from '@/types/domain';
import { cn, formatDateTime } from '@/lib/utils';

export function AppShell({
  allowedRoles,
  children,
}: {
  allowedRoles: readonly Role[];
  children: React.ReactNode;
}) {
  const { user, loading, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      const returnTo = encodeURIComponent(pathname || '/');
      router.replace(`/login?returnTo=${returnTo}`);
    }
  }, [loading, user, pathname, router]);

  const notificationsQuery = useQuery({
    queryKey: ['notifications'],
    queryFn: () =>
      apiRequest<{ items: NotificationRecord[]; unreadCount: number }>('/notifications'),
    enabled: Boolean(user),
    refetchInterval: 30_000,
  });

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-canvas p-8">
        <PageSkeleton />
      </div>
    );
  }

  if (!allowedRoles.includes(user.role)) {
    return (
      <div className="min-h-screen bg-canvas p-8">
        <UnauthorizedState homeHref={getRoleHomePath(user.role)} />
      </div>
    );
  }

  const navItems = ROLE_NAVIGATION[user.role];
  const unreadCount = notificationsQuery.data?.data.unreadCount ?? 0;

  async function handleLogout() {
    await logout();
    router.replace('/login');
  }

  const sidebarContent = (
    <div className="flex h-full flex-col bg-orbit-navy text-white">
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border-2 border-orbit-accent font-mono text-xs font-bold">
            FO
          </span>
          <div>
            <p className="font-display text-base font-semibold leading-tight">Fleet Orbit</p>
            <p className="font-mono text-[10px] uppercase tracking-wider text-slate-300">
              {ROLE_LABELS[user.role]}
            </p>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded p-1 text-slate-300 hover:bg-white/10 lg:hidden"
          aria-label="Close navigation menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Primary navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={cn(
                'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                active
                  ? 'bg-signal-orange text-white'
                  : 'text-slate-200 hover:bg-white/10 hover:text-white',
              )}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-4">
        <div className="mb-3 truncate text-xs text-slate-300">
          <p className="truncate font-semibold text-white">{user.name}</p>
          <p className="truncate font-mono text-[11px]">{user.email}</p>
        </div>
        <button
          type="button"
          onClick={() => void handleLogout()}
          className="flex w-full items-center justify-center gap-2 rounded-md border border-white/20 px-3 py-2 text-xs font-medium text-white hover:bg-white/10"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-canvas">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">{sidebarContent}</aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/40" onClick={() => setSidebarOpen(false)} />
          <aside className="relative z-10 w-64 max-w-[85vw]">{sidebarContent}</aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border-subtle bg-surface px-4 lg:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-md p-2 text-muted hover:bg-slate-100 lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="font-mono text-xs uppercase tracking-wider text-muted">
              {ROLE_LABELS[user.role]} Control Center
            </span>
          </div>

          <div className="relative flex items-center gap-3">
            <button
              type="button"
              onClick={() => setNotifOpen((prev) => !prev)}
              className="relative rounded-md p-2 text-muted hover:bg-slate-100 hover:text-ink"
              aria-label="Notifications"
            >
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-signal-orange px-1 font-mono text-[10px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute top-12 right-0 z-40 w-80 rounded-lg border border-border-subtle bg-surface p-3 shadow-xl">
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-sm font-semibold text-orbit-navy">Notifications</p>
                  <button
                    type="button"
                    className="text-xs text-signal-orange hover:underline"
                    onClick={() => setNotifOpen(false)}
                  >
                    Close
                  </button>
                </div>
                <div className="max-h-72 space-y-2 overflow-y-auto">
                  {(notificationsQuery.data?.data.items ?? []).length === 0 ? (
                    <p className="py-4 text-center text-xs text-muted">No notifications yet.</p>
                  ) : (
                    (notificationsQuery.data?.data.items ?? []).slice(0, 8).map((item) => (
                      <div
                        key={item.id}
                        className="rounded-md border border-border-subtle bg-canvas p-2.5 text-xs"
                      >
                        <p className="font-semibold text-ink">{item.title}</p>
                        <p className="mt-0.5 text-muted">{item.body}</p>
                        <p className="mt-1 font-mono text-[10px] text-muted">
                          {formatDateTime(item.createdAt)}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6">{children}</main>
      </div>

      <OrbitAiDrawer />
    </div>
  );
}
