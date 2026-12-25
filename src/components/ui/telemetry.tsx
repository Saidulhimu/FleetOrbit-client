import { cn } from '@/lib/utils';
import type { LucideIcon } from 'lucide-react';

export function MetricCard({
  label,
  value,
  sublabel,
  icon: Icon,
  mono = true,
  className,
}: {
  label: string;
  value: string | number;
  sublabel?: string;
  icon?: LucideIcon;
  mono?: boolean;
  className?: string;
}) {
  return (
    <div className={cn('rounded-lg border border-border-subtle bg-surface p-5', className)}>
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-medium uppercase tracking-wide text-muted">{label}</p>
        {Icon && <Icon className="h-4 w-4 shrink-0 text-orbit-navy/70" aria-hidden="true" />}
      </div>
      <p className={cn('mt-2 text-2xl font-bold text-orbit-navy', mono && 'font-mono')}>{value}</p>
      {sublabel && <p className="mt-1 text-xs text-muted">{sublabel}</p>}
    </div>
  );
}

export function Timeline({
  items,
}: {
  items: Array<{
    id: string;
    title: string;
    timestamp: string;
    subtitle?: string;
    tone?: 'default' | 'success' | 'warning' | 'danger';
  }>;
}) {
  return (
    <ol className="space-y-4">
      {items.map((item, idx) => {
        const dotColor =
          item.tone === 'success'
            ? 'bg-status-success'
            : item.tone === 'warning'
              ? 'bg-status-warning'
              : item.tone === 'danger'
                ? 'bg-status-danger'
                : 'bg-orbit-navy';
        return (
          <li key={item.id} className="relative flex gap-3 pb-1">
            <div className="flex flex-col items-center">
              <span className={`mt-1 h-2.5 w-2.5 rounded-full ${dotColor}`} aria-hidden="true" />
              {idx < items.length - 1 && (
                <span className="mt-1 h-full w-px bg-border-subtle" aria-hidden="true" />
              )}
            </div>
            <div className="min-w-0 flex-1 pb-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-semibold text-ink">{item.title}</p>
                <span className="font-mono text-xs text-muted">{item.timestamp}</span>
              </div>
              {item.subtitle && <p className="mt-0.5 text-xs text-muted">{item.subtitle}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-orbit-navy">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
