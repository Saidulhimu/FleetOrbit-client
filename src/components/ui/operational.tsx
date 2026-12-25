import { CheckCircle2, Radio, WifiOff, AlertTriangle, XCircle } from 'lucide-react';
import type { BlockReason, TrackingSource } from '@/types/domain';
import { formatDateTime } from '@/lib/utils';

export function EligibilityChecklist({
  eligible,
  blockReasons,
}: {
  eligible: boolean;
  blockReasons: BlockReason[];
}) {
  if (eligible) {
    return (
      <div className="flex items-center gap-1.5 text-xs font-medium text-status-success">
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>Eligible for dispatch</span>
      </div>
    );
  }

  return (
    <ul className="space-y-1">
      {blockReasons.map((reason) => (
        <li key={reason.code} className="flex items-start gap-1.5 text-xs text-status-danger">
          <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>
            <strong className="font-mono">{reason.code}:</strong> {reason.message}
          </span>
        </li>
      ))}
    </ul>
  );
}

export function StaleGpsIndicator({
  source,
  stale,
  recordedAt,
}: {
  source?: TrackingSource | null;
  stale?: boolean;
  recordedAt?: string | null;
}) {
  if (!source || !recordedAt) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-muted">
        <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
        No GPS Signal
      </span>
    );
  }

  if (source === 'SIMULATED') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-status-warning">
        <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
        SIMULATED · {formatDateTime(recordedAt)}
      </span>
    );
  }

  if (stale) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-xs font-medium text-status-danger">
        <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
        Stale GPS · Last: {formatDateTime(recordedAt)}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-status-success">
      <Radio className="h-3.5 w-3.5" aria-hidden="true" />
      Live GPS · {formatDateTime(recordedAt)}
    </span>
  );
}
