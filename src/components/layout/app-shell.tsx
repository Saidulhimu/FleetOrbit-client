'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Bell, CheckCheck, LogOut, Menu, X } from 'lucide-react';
import { ROLE_NAVIGATION_GROUPS } from '@/config/navigation';
import { queryKeys } from '@/lib/query-keys';
import { notificationsService } from '@/services';
import { OrbitAiProvider } from '@/components/ai/orbit-ai-context';
import { useAuth } from '@/components/providers/auth-provider';
import { PageSkeleton, UnauthorizedState } from '@/components/ui/states';
import { OrbitAiDrawer } from '@/components/ui/orbit-ai-drawer';
import { getRoleHomePath, ROLE_LABELS, type Role } from '@/types/domain';
import { FleetOrbitLogo } from '@/components/ui/brand-logo';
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
  const queryClient = useQueryClient();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement | null>(null);
  const loggingOutRef = useRef(false);

  useEffect(() => {
    if (!notifOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setNotifOpen(false);
    }
    function onClickOutside(event: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setNotifOpen(false);
      }
    }
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, [notifOpen]);

  async function markNotificationRead(id: string) {
    try {
      await notificationsService.markRead(id);
      await queryClient.invalidateQueries({ queryKey: queryKeys.notifications.all });
    } catch {
      // Keep UI responsive; next poll refreshes state.
    }
  }

  async function markAllNotificationsRead() {
    try {
      await notificationsService.markAllRead();
      await queryClient.invalidateQueries({ queryKey: queryKeys.notifications.all });
    } catch {
      // Keep UI responsive; next poll refreshes state.
    }
  }

  useEffect(() => {
    if (!loading && !user) {
      if (loggingOutRef.current) {
        router.replace('/login');
      } else {
        const returnTo = encodeURIComponent(pathname || '/');
        router.replace(`/login?returnTo=${returnTo}`);
      }
    }
  }, [loading, user, pathname, router]);

  const notificationsQuery = useQuery({
    queryKey: queryKeys.notifications.all,
    queryFn: () => notificationsService.list(),
    enabled: Boolean(user),
    staleTime: 45_000,
    refetchInterval: 60_000,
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

  const navGroups = ROLE_NAVIGATION_GROUPS[user.role];
  const unreadCount = notificationsQuery.data?.data.unreadCount ?? 0;
  const userInitials = user.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  async function handleLogout() {
    loggingOutRef.current = true;
    await logout();
    queryClient.clear();
    router.replace('/login');
  }

  const sidebarContent = (
    <div className="flex h-full flex-col bg-orbit-navy text-white">
      <div className="flex h-[68px] items-center justify-between border-b border-white/10 px-4">
        <Link href="/" className="block min-w-0">
          <FleetOrbitLogo variant="light" size="sm" />
          <p className="mt-0.5 pl-1 font-mono text-[10px] uppercase tracking-wider text-emerald-live/90">
            {ROLE_LABELS[user.role]}
          </p>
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

      <nav
        className="fo-sidebar-scroll flex-1 space-y-4 overflow-y-auto px-3 py-3.5"
        aria-label="Primary navigation"
      >
        {navGroups.map((group) => (
          <div key={group.heading} className="space-y-0.5">
            <p className="mb-1 px-2.5 text-[10px] font-semibold uppercase tracking-widest text-slate-400/90">
              {group.heading}
            </p>
            {group.items.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch
                  onClick={() => setSidebarOpen(false)}
                  className={cn(
                    'group relative flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-[13px] font-medium transition-colors duration-150',
                    active
                      ? 'bg-electric-blue text-white shadow-sm shadow-blue-950/30'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white',
                  )}
                >
                  <Icon
                    className={cn('h-4 w-4 shrink-0', active ? 'text-white' : 'text-slate-400 group-hover:text-white')}
                    aria-hidden="true"
                  />
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="border-t border-white/10 p-3.5">
        <div className="mb-2.5 flex items-center gap-2.5">
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-xs font-semibold text-white">
            {userInitials || 'U'}
          </span>
          <div className="min-w-0 flex-1 text-xs">
            <p className="truncate font-semibold text-white">{user.name}</p>
            <p className="truncate font-mono text-[10px] text-slate-400">{user.email}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => void handleLogout()}
          className="flex w-full items-center justify-center gap-2 rounded-md border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-white/10 hover:text-white"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <OrbitAiProvider>
      <div className="flex min-h-screen bg-canvas">
      {/* Desktop Sidebar (sticky full-height so bottom links never clip) */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 lg:block">{sidebarContent}</aside>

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

          <div ref={notifRef} className="relative flex items-center gap-3">
            <button
              type="button"
              onClick={() => setNotifOpen((prev) => !prev)}
              className="relative rounded-md p-2 text-muted hover:bg-slate-100 hover:text-ink"
              aria-label="Notifications"
              aria-expanded={notifOpen}
            >
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-signal-orange px-1 font-mono text-[10px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute top-12 right-0 z-40 w-80 rounded-xl border border-border-subtle bg-surface p-3 shadow-2xl">
                <div className="mb-2 flex items-center justify-between gap-2 border-b border-border-subtle pb-2">
                  <p className="text-sm font-semibold text-orbit-navy">
                    Notifications {unreadCount > 0 ? `(${unreadCount})` : ''}
                  </p>
                  <div className="flex items-center gap-2">
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-text hover:underline"
                        onClick={() => void markAllNotificationsRead()}
                      >
                        <CheckCheck className="h-3.5 w-3.5" />
                        Mark all read
                      </button>
                    )}
                    <button
                      type="button"
                      className="text-xs text-electric-blue hover:underline"
                      onClick={() => setNotifOpen(false)}
                    >
                      Close
                    </button>
                  </div>
                </div>
                <div className="max-h-72 space-y-2 overflow-y-auto">
                  {(notificationsQuery.data?.data.items ?? []).length === 0 ? (
                    <p className="py-4 text-center text-xs text-muted">No notifications yet.</p>
                  ) : (
                    (notificationsQuery.data?.data.items ?? []).slice(0, 12).map((item) => {
                      const isUnread = !item.readAt;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            if (isUnread) void markNotificationRead(item.id);
                          }}
                          className={cn(
                            'w-full rounded-lg border p-2.5 text-left text-xs transition-colors',
                            isUnread
                              ? 'border-blue-200 bg-blue-50/50 hover:bg-blue-50'
                              : 'border-border-subtle bg-canvas hover:bg-slate-100',
                          )}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="font-semibold text-ink">{item.title}</p>
                            {isUnread && (
                              <span
                                className="mt-1 h-2 w-2 shrink-0 rounded-full bg-electric-blue"
                                aria-label="Unread"
                              />
                            )}
                          </div>
                          <p className="mt-0.5 text-muted">{item.body}</p>
                          <p className="mt-1 font-mono text-[10px] text-muted">
                            {formatDateTime(item.createdAt)}
                          </p>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6">
          <div key={pathname} className="fo-page-enter">
            {children}
          </div>
        </main>
      </div>

      <OrbitAiDrawer />
    </div>
    </OrbitAiProvider>
  );
}
