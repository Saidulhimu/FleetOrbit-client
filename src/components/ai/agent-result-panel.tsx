'use client';

import { useState, type ReactNode } from 'react';
import { CheckCircle2, Database, FileText, X } from 'lucide-react';
import { Card } from '@/components/ui/primitives';
import { formatDateTime } from '@/lib/utils';

export interface AgentEvidenceItem {
  id: string;
  text: string;
  category?: string;
}

export interface AgentSuggestionItem {
  text: string;
  evidenceIds: string[];
}

export interface AgentRunPayload<TMeta = Record<string, unknown>> {
  agent: string;
  mode: 'live' | 'fallback';
  provider?: string;
  model?: string;
  generatedAt: string;
  durationMs: number;
  cached?: boolean;
  disclaimer?: string;
  output: {
    summary: string;
    suggestions: AgentSuggestionItem[];
  };
  evidence: AgentEvidenceItem[];
  meta?: TMeta;
}

interface AgentResultPanelProps<TMeta = Record<string, unknown>> {
  title: string;
  result: AgentRunPayload<TMeta>;
  onClose?: () => void;
  action?: ReactNode;
}

/**
 * Renders structured, evidence-backed agent results as plain escaped text.
 * Clearly distinguishes live model output from deterministic verified fallback.
 */
export function AgentResultPanel<TMeta = Record<string, unknown>>({
  title,
  result,
  onClose,
  action,
}: AgentResultPanelProps<TMeta>) {
  const [activeEvidenceId, setActiveEvidenceId] = useState<string | null>(null);
  const evidenceMap = new Map(result.evidence.map((e) => [e.id, e]));
  const activeEvidence = activeEvidenceId ? evidenceMap.get(activeEvidenceId) : null;

  const isLive = result.mode === 'live';

  return (
    <Card className="space-y-3 border-slate-300 bg-surface p-4">
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-border-subtle pb-2.5">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-display text-sm font-semibold text-orbit-navy">{title}</h3>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                isLive
                  ? 'bg-emerald-50 text-emerald-text'
                  : 'bg-slate-100 text-slate-700'
              }`}
            >
              {isLive ? (
                <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
              ) : (
                <Database className="h-3 w-3" aria-hidden="true" />
              )}
              {isLive
                ? `Live AI · ${result.provider ?? 'provider'}${result.model ? ` / ${result.model}` : ''}`
                : 'Verified Fallback'}
            </span>
            {result.cached && (
              <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-medium text-electric-blue">
                Cached
              </span>
            )}
          </div>
          <p className="text-[11px] text-muted">
            Generated {formatDateTime(result.generatedAt)} · {result.evidence.length} evidence
            record(s)
          </p>
        </div>

        <div className="flex items-center gap-2">
          {action}
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="rounded p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-orbit-navy"
              aria-label="Close panel"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      <p className="text-sm leading-relaxed text-ink">{result.output.summary}</p>

      {result.output.suggestions.length > 0 && (
        <ul className="space-y-2">
          {result.output.suggestions.map((item, idx) => (
            <li
              key={`${idx}-${item.evidenceIds.join('-')}`}
              className="rounded-md border border-border-subtle bg-canvas px-3 py-2 text-xs text-slate-800"
            >
              <p className="leading-snug">{item.text}</p>
              <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                {item.evidenceIds.map((evId) => (
                  <button
                    key={evId}
                    type="button"
                    onClick={() =>
                      setActiveEvidenceId((prev) => (prev === evId ? null : evId))
                    }
                    className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 font-mono text-[10px] font-medium transition-colors ${
                      activeEvidenceId === evId
                        ? 'border-orbit-navy bg-orbit-navy text-white'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-slate-400 hover:text-orbit-navy'
                    }`}
                  >
                    <FileText className="h-2.5 w-2.5" aria-hidden="true" />
                    {evId}
                  </button>
                ))}
              </div>
            </li>
          ))}
        </ul>
      )}

      {activeEvidence && (
        <div className="rounded-md border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-700">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] font-semibold text-orbit-navy">
              Source {activeEvidence.id}
              {activeEvidence.category ? ` · ${activeEvidence.category}` : ''}
            </span>
            <button
              type="button"
              onClick={() => setActiveEvidenceId(null)}
              className="text-[10px] font-medium text-muted hover:text-orbit-navy"
            >
              Hide
            </button>
          </div>
          <p className="mt-1 leading-snug">{activeEvidence.text}</p>
        </div>
      )}

      {result.disclaimer && (
        <p className="border-t border-border-subtle pt-2 text-[11px] text-muted">
          {result.disclaimer}
        </p>
      )}
    </Card>
  );
}
