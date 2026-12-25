import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Lock,
  PauseCircle,
  Truck,
  XCircle,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';

type Tone = 'success' | 'warning' | 'danger' | 'info' | 'neutral';

const toneStyles: Record<Tone, string> = {
  success: 'bg-emerald-50 text-status-success border-emerald-200',
  warning: 'bg-amber-50 text-status-warning border-amber-200',
  danger: 'bg-red-50 text-status-danger border-red-200',
  info: 'bg-teal-50 text-status-info border-teal-200',
  neutral: 'bg-slate-100 text-muted border-slate-200',
};

const statusMap: Record<string, { label: string; tone: Tone; icon: LucideIcon }> = {
  // Operational & Shipment states
  PENDING_PAYMENT: { label: 'Pending Payment', tone: 'warning', icon: Clock },
  CONFIRMED: { label: 'Confirmed', tone: 'info', icon: CheckCircle2 },
  ASSIGNED: { label: 'Assigned', tone: 'info', icon: Truck },
  ACCEPTED: { label: 'Accepted', tone: 'info', icon: CheckCircle2 },
  PICKED_UP: { label: 'Picked Up', tone: 'info', icon: Truck },
  IN_TRANSIT: { label: 'In Transit', tone: 'info', icon: Truck },
  IN_PROGRESS: { label: 'In Progress', tone: 'info', icon: Truck },
  OUT_FOR_DELIVERY: { label: 'Out for Delivery', tone: 'warning', icon: Truck },
  DELIVERED: { label: 'Delivered', tone: 'success', icon: CheckCircle2 },
  COMPLETED: { label: 'Completed', tone: 'success', icon: CheckCircle2 },
  PAUSED: { label: 'Paused', tone: 'warning', icon: PauseCircle },
  ON_HOLD: { label: 'On Hold', tone: 'warning', icon: PauseCircle },
  FAILED_ATTEMPT: { label: 'Failed Attempt', tone: 'danger', icon: AlertTriangle },
  FAILED: { label: 'Failed', tone: 'danger', icon: XCircle },
  CANCELLED: { label: 'Cancelled', tone: 'neutral', icon: XCircle },
  RETURNED: { label: 'Returned', tone: 'danger', icon: AlertTriangle },
  DRAFT: { label: 'Draft', tone: 'neutral', icon: Clock },

  // Vehicles / Drivers / Maintenance
  ACTIVE: { label: 'Active', tone: 'success', icon: CheckCircle2 },
  ON_DUTY: { label: 'On Duty', tone: 'success', icon: CheckCircle2 },
  OFF_DUTY: { label: 'Off Duty', tone: 'neutral', icon: PauseCircle },
  UNAVAILABLE: { label: 'Unavailable', tone: 'danger', icon: XCircle },
  IN_MAINTENANCE: { label: 'In Maintenance', tone: 'warning', icon: Lock },
  RETIRED: { label: 'Retired', tone: 'neutral', icon: Lock },
  SCHEDULED: { label: 'Scheduled', tone: 'info', icon: Clock },
  REPORTED: { label: 'Reported', tone: 'warning', icon: AlertTriangle },

  // Payments
  UNPAID: { label: 'Unpaid', tone: 'warning', icon: Clock },
  INITIATED: { label: 'Initiated', tone: 'info', icon: Clock },
  PAID: { label: 'Paid', tone: 'success', icon: CheckCircle2 },
  REFUNDED: { label: 'Refunded', tone: 'neutral', icon: CheckCircle2 },
  COD_DUE: { label: 'COD Due', tone: 'warning', icon: Clock },
  COD_COLLECTED: { label: 'COD Collected', tone: 'info', icon: CheckCircle2 },
  COD_SETTLED: { label: 'COD Settled', tone: 'success', icon: CheckCircle2 },
  COD_CANCELLED: { label: 'COD Cancelled', tone: 'neutral', icon: XCircle },

  // Exceptions
  OPEN: { label: 'Open', tone: 'danger', icon: AlertTriangle },
  ACKNOWLEDGED: { label: 'Acknowledged', tone: 'warning', icon: Clock },
  RESOLVED: { label: 'Resolved', tone: 'success', icon: CheckCircle2 },

  // GPS source
  GPS: { label: 'Live GPS', tone: 'success', icon: CheckCircle2 },
  SIMULATED: { label: 'Simulated', tone: 'warning', icon: AlertTriangle },
};

/**
 * StatusBadge never communicates state by color alone — always pairs icon + readable label.
 */
export function StatusBadge({ status, className }: { status: string; className?: string }) {
  const entry = statusMap[status] ?? {
    label: status.replaceAll('_', ' '),
    tone: 'neutral' as Tone,
    icon: Clock,
  };
  const Icon = entry.icon;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap',
        toneStyles[entry.tone],
        className,
      )}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{entry.label}</span>
    </span>
  );
}
