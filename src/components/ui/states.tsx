import Link from 'next/link';
import { AlertTriangle, Inbox, ShieldAlert } from 'lucide-react';
import { Button } from './primitives';

export function Skeleton({ className = 'h-5 w-full' }: { className?: string }) {
  return <div className={`animate-pulse rounded-md bg-slate-200 ${className}`} aria-hidden="true" />;
}

export function PageSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading content">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((item) => (
          <div key={item} className="rounded-lg border border-border-subtle bg-surface p-5">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="mt-3 h-8 w-32" />
          </div>
        ))}
      </div>
      <div className="rounded-lg border border-border-subtle bg-surface p-6 space-y-3">
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
      </div>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border-subtle bg-surface px-6 py-12 text-center">
      <Inbox className="h-9 w-9 text-muted" aria-hidden="true" />
      <h3 className="mt-3 font-display text-base font-semibold text-orbit-navy">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-muted">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ErrorState({
  title = 'Unable to load data',
  message,
  onRetry,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-lg border border-red-200 bg-red-50 px-6 py-10 text-center"
    >
      <AlertTriangle className="h-8 w-8 text-status-danger" aria-hidden="true" />
      <h3 className="mt-3 font-display text-base font-semibold text-status-danger">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-red-900">{message}</p>
      {onRetry && (
        <Button variant="outline" size="sm" className="mt-4" onClick={onRetry}>
          Retry
        </Button>
      )}
    </div>
  );
}

export function UnauthorizedState({
  message,
  homeHref,
}: {
  message?: string;
  homeHref?: string;
}) {
  return (
    <div className="mx-auto my-12 flex max-w-lg flex-col items-center rounded-lg border border-border-subtle bg-surface px-6 py-12 text-center">
      <ShieldAlert className="h-10 w-10 text-status-danger" aria-hidden="true" />
      <h2 className="mt-3 font-display text-xl font-semibold text-orbit-navy">403 — Access Denied</h2>
      <p className="mt-2 text-sm text-muted">
        {message ?? 'Your current role does not have permission to view this workspace.'}
      </p>
      {homeHref && (
        <Link
          href={homeHref}
          className="mt-5 rounded-md bg-orbit-navy px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
        >
          Go to My Dashboard
        </Link>
      )}
    </div>
  );
}
