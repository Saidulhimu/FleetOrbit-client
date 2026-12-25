import type { ButtonHTMLAttributes, InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'danger' | 'urgent' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'bg-electric-blue text-white hover:bg-electric-blue-hover focus-visible:ring-electric-blue',
  secondary: 'bg-orbit-navy text-white hover:bg-orbit-navy-soft focus-visible:ring-orbit-navy',
  outline: 'border border-border-subtle bg-surface text-ink hover:bg-slate-50 focus-visible:ring-electric-blue',
  danger: 'bg-status-danger text-white hover:bg-red-800 focus-visible:ring-status-danger',
  urgent: 'bg-signal-orange text-white hover:bg-signal-orange-hover focus-visible:ring-signal-orange',
  ghost: 'text-muted hover:bg-slate-100 hover:text-ink focus-visible:ring-electric-blue',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-xs',
  md: 'h-10 px-4 text-sm',
  lg: 'h-12 px-6 text-base',
};

export function Button({
  className,
  variant = 'primary',
  size = 'md',
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
        variantClasses[variant],
        sizeClasses[size],
        className,
      )}
      {...props}
    />
  );
}

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        'h-10 w-full rounded-md border border-border-subtle bg-surface px-3 text-sm text-ink placeholder:text-slate-400 focus:border-orbit-navy focus:outline-none focus:ring-2 focus:ring-orbit-navy/20 disabled:bg-slate-100 disabled:text-muted',
        className,
      )}
      {...props}
    />
  );
}

export function Select({ className, children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        'h-10 w-full rounded-md border border-border-subtle bg-surface px-3 text-sm text-ink focus:border-orbit-navy focus:outline-none focus:ring-2 focus:ring-orbit-navy/20 disabled:bg-slate-100',
        className,
      )}
      {...props}
    >
      {children}
    </select>
  );
}

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        'min-h-[88px] w-full rounded-md border border-border-subtle bg-surface px-3 py-2 text-sm text-ink placeholder:text-slate-400 focus:border-orbit-navy focus:outline-none focus:ring-2 focus:ring-orbit-navy/20 disabled:bg-slate-100',
        className,
      )}
      {...props}
    />
  );
}

export function Card({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div className={cn('rounded-lg border border-border-subtle bg-surface p-5', className)}>
      {children}
    </div>
  );
}

export function Field({
  label,
  htmlFor,
  error,
  hint,
  children,
}: {
  label: string;
  htmlFor?: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="block text-sm font-medium text-ink">
        {label}
      </label>
      {children}
      {hint && !error && <p className="text-xs text-muted">{hint}</p>}
      {error && <p className="text-xs font-medium text-status-danger">{error}</p>}
    </div>
  );
}
