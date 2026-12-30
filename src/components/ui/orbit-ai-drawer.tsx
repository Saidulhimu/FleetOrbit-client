'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  CheckCircle2,
  Database,
  FileText,
  Layers,
  MessageSquareText,
  RefreshCw,
  Send,
  Truck,
  Wrench,
  X,
} from 'lucide-react';
import { useOrbitAi, type AgentKey } from '@/components/ai/orbit-ai-context';
import { useAuth } from '@/components/providers/auth-provider';
import { apiRequest } from '@/lib/api-client';
import { getErrorMessage } from '@/lib/errors';
import { cn, formatDateTime } from '@/lib/utils';
import type { Role, ShipmentRecord } from '@/types/domain';
import { Button, Input, Select } from './primitives';
import { useToast } from './toast';

interface AiProposal {
  id: string;
  title: string;
  summary: string;
  status: string;
}

interface ChatEntry {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  proposal?: AiProposal | null;
}

interface EvidenceItem {
  id: string;
  text: string;
  category?: string;
}

interface SuggestionItem {
  text: string;
  evidenceIds: string[];
}

interface LoadMatch {
  vehicleId: string;
  vehicleName: string;
  regNo: string;
  remainingWeightKg: number;
  remainingVolumeL: number;
  weightUtilizationPct: number;
  volumeUtilizationPct: number;
  driverId: string | null;
  driverName: string | null;
  driverLicenceClass: string | null;
}

interface DispatchFitMeta {
  totalWeightKg: number;
  totalVolumeL: number;
  shipmentCount: number;
  eligibleCount: number;
  excludedCount: number;
  topMatch: LoadMatch | null;
  eligibleVehicles?: LoadMatch[];
  excludedVehicles?: Array<{ vehicleName: string; regNo: string; reasons: string[] }>;
}

interface MaintenanceMeta {
  inMaintenance: number;
  overdueServices: number;
  missingFields: number;
  openExceptions: number;
  expiredOrExpiringLicences: number;
  delayedShipments: number;
}

interface AgentResponse<TMeta = Record<string, unknown>> {
  agent: AgentKey;
  mode: 'live' | 'fallback';
  provider?: string;
  model?: string;
  generatedAt: string;
  durationMs: number;
  cached?: boolean;
  disclaimer?: string;
  output: {
    summary: string;
    suggestions: SuggestionItem[];
  };
  evidence: EvidenceItem[];
  meta?: TMeta;
}

const ROLE_PROMPTS: Record<Role, string[]> = {
  ADMIN: ['Vehicles in maintenance', 'Unassigned loads summary', 'Expired driver licences'],
  DISPATCHER: ['Vehicles in maintenance', 'Unassigned loads summary', 'Available drivers & trucks'],
  FLEET_MANAGER: ['Overdue service alerts', 'Missing vehicle documents', 'Expiring driver licences'],
  DRIVER: ['My active trip status', 'My licence validity'],
  CUSTOMER: ['My latest shipment status', 'Check payment status'],
};

function ModeBadge({ mode, provider, model, cached }: { mode: 'live' | 'fallback'; provider?: string; model?: string; cached?: boolean }) {
  const isLive = mode === 'live';
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span
        className={cn(
          'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold',
          isLive ? 'bg-emerald-50 text-emerald-text' : 'bg-slate-200/80 text-slate-700',
        )}
      >
        {isLive ? <CheckCircle2 className="h-3 w-3" /> : <Database className="h-3 w-3" />}
        {isLive ? `Live · ${provider ?? 'AI'}${model ? ` (${model})` : ''}` : 'Verified Fallback'}
      </span>
      {cached && (
        <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-medium text-electric-blue">
          Cached
        </span>
      )}
    </div>
  );
}

function AgentSkeleton() {
  return (
    <div className="animate-pulse space-y-2.5 rounded-lg border border-slate-200 bg-white p-3.5">
      <div className="h-3 w-2/5 rounded bg-slate-200" />
      <div className="h-3 w-full rounded bg-slate-100" />
      <div className="h-3 w-5/6 rounded bg-slate-100" />
      <div className="grid grid-cols-3 gap-2 pt-1">
        <div className="h-10 rounded bg-slate-100" />
        <div className="h-10 rounded bg-slate-100" />
        <div className="h-10 rounded bg-slate-100" />
      </div>
    </div>
  );
}

/**
 * Unified OrbitAI Operations Hub:
 * - "Agents" tab houses role-scoped EJP-14 bounded agents with structured proof & 1-click actions.
 * - "Ask" tab provides fast role-scoped Q&A backed by parallel live PostgreSQL snapshots.
 */
export function OrbitAiDrawer() {
  const { user } = useAuth();
  const { pushToast } = useToast();
  const { open, setOpen, tab, setTab, trigger, clearTrigger, applyDispatchMatch } = useOrbitAi();

  const [input, setInput] = useState('');
  const [conversationId, setConversationId] = useState<string | undefined>();
  const [messages, setMessages] = useState<ChatEntry[]>([
    {
      id: 'welcome',
      sender: 'assistant',
      text: 'Ask about live shipments, vehicles, maintenance, or driver readiness.',
    },
  ]);
  const [sending, setSending] = useState(false);

  const [activeAgentKey, setActiveAgentKey] = useState<AgentKey | null>(null);
  const [agentBusy, setAgentBusy] = useState<AgentKey | null>(null);
  const [dispatchResult, setDispatchResult] = useState<AgentResponse<DispatchFitMeta> | null>(null);
  const [maintResult, setMaintResult] = useState<AgentResponse<MaintenanceMeta> | null>(null);
  const [customerResult, setCustomerResult] = useState<AgentResponse | null>(null);
  const [customerShipmentId, setCustomerShipmentId] = useState('');
  const [selectedEvidence, setSelectedEvidence] = useState<EvidenceItem | null>(null);

  const scrollRef = useRef<HTMLDivElement | null>(null);

  const canDispatch = user?.role === 'ADMIN' || user?.role === 'DISPATCHER';
  const canFleet = user?.role === 'ADMIN' || user?.role === 'FLEET_MANAGER';
  const isCustomer = user?.role === 'CUSTOMER';
  const isDriver = user?.role === 'DRIVER';

  const customerShipmentsQuery = useQuery({
    queryKey: ['ai-customer-shipments'],
    queryFn: () => apiRequest<ShipmentRecord[]>('/shipments?limit=25'),
    enabled: Boolean(open && isCustomer),
    staleTime: 30_000,
  });

  useEffect(() => {
    if (!customerShipmentId && customerShipmentsQuery.data?.data[0]) {
      setCustomerShipmentId(customerShipmentsQuery.data.data[0].id);
    }
  }, [customerShipmentId, customerShipmentsQuery.data]);

  const runAgent = useCallback(
    async (agent: AgentKey, options?: { shipmentIds?: string[]; shipmentId?: string }) => {
      setAgentBusy(agent);
      setActiveAgentKey(agent);
      setSelectedEvidence(null);
      try {
        if (agent === 'dispatch-fit') {
          const res = await apiRequest<AgentResponse<DispatchFitMeta>>('/ai/agents/dispatch-fit', {
            method: 'POST',
            body: options?.shipmentIds?.length ? { shipmentIds: options.shipmentIds } : {},
          });
          setDispatchResult(res.data);
        } else if (agent === 'maintenance-brief') {
          const res = await apiRequest<AgentResponse<MaintenanceMeta>>(
            '/ai/agents/maintenance-brief',
            { method: 'POST' },
          );
          setMaintResult(res.data);
        } else if (agent === 'delivery-status') {
          const targetId = options?.shipmentId ?? customerShipmentId;
          if (!targetId) {
            pushToast({ variant: 'info', title: 'Select a shipment first' });
            return;
          }
          setCustomerShipmentId(targetId);
          const res = await apiRequest<AgentResponse>('/ai/agents/delivery-status', {
            method: 'POST',
            body: { shipmentId: targetId },
          });
          setCustomerResult(res.data);
        }
      } catch (error) {
        pushToast({
          variant: 'error',
          title: 'Agent could not run',
          description: getErrorMessage(error),
        });
      } finally {
        setAgentBusy(null);
      }
    },
    [customerShipmentId, pushToast],
  );

  // Execute page-triggered agent runs automatically when a dashboard button opens OrbitAI.
  useEffect(() => {
    if (!trigger) return;
    const req = trigger;
    clearTrigger();
    void runAgent(req.agent, {
      shipmentIds: req.shipmentIds,
      shipmentId: req.shipmentId,
    });
  }, [trigger, clearTrigger, runAgent]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false);
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, setOpen]);

  useEffect(() => {
    if (open && tab === 'ask' && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open, tab, sending]);

  async function submitPrompt(rawPrompt: string) {
    const prompt = rawPrompt.trim();
    if (!prompt || sending) return;

    const userMsgId = `u-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setMessages((prev) => [...prev, { id: userMsgId, sender: 'user', text: prompt }]);
    setInput('');
    setSending(true);

    try {
      const res = await apiRequest<{
        conversationId: string;
        message: { id?: string; content: string };
        proposal: AiProposal | null;
      }>('/ai/chat', {
        method: 'POST',
        body: { conversationId, message: prompt },
      });
      setConversationId(res.data.conversationId);
      setMessages((prev) => [
        ...prev,
        {
          id: res.data.message.id ?? `a-${Date.now()}`,
          sender: 'assistant',
          text: res.data.message.content,
          proposal: res.data.proposal,
        },
      ]);
    } catch (error) {
      pushToast({
        variant: 'error',
        title: 'OrbitAI unavailable',
        description: getErrorMessage(error),
      });
    } finally {
      setSending(false);
    }
  }

  async function confirmProposal(proposalId: string) {
    try {
      await apiRequest(`/ai/proposals/${proposalId}/confirm`, { method: 'POST' });
      setMessages((prev) =>
        prev.map((m) =>
          m.proposal?.id === proposalId
            ? { ...m, proposal: { ...m.proposal, status: 'CONFIRMED' } }
            : m,
        ),
      );
      pushToast({
        variant: 'success',
        title: 'Proposal confirmed',
        description: 'Open Dispatch Board to execute the assignment.',
      });
    } catch (error) {
      pushToast({
        variant: 'error',
        title: 'Could not confirm proposal',
        description: getErrorMessage(error),
      });
    }
  }

  function renderEvidenceButtons(item: SuggestionItem, evidenceList: EvidenceItem[]) {
    const evMap = new Map(evidenceList.map((e) => [e.id, e]));
    return (
      <div className="mt-1.5 flex flex-wrap gap-1">
        {item.evidenceIds.map((id) => {
          const ev = evMap.get(id);
          const isActive = selectedEvidence?.id === id && selectedEvidence.text === ev?.text;
          return (
            <button
              key={id}
              type="button"
              onClick={() => {
                if (!ev) return;
                setSelectedEvidence(isActive ? null : ev);
              }}
              className={cn(
                'inline-flex items-center gap-0.5 rounded border px-1.5 py-0.5 font-mono text-[10px] font-medium transition-colors',
                isActive
                  ? 'border-orbit-navy bg-orbit-navy text-white'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-slate-400 hover:text-orbit-navy',
              )}
            >
              <FileText className="h-2.5 w-2.5" />
              {id}
            </button>
          );
        })}
      </div>
    );
  }

  const quickPrompts = user ? ROLE_PROMPTS[user.role] : [];
  const fleetHref = user?.role === 'ADMIN' ? '/admin' : '/fleet';
  const dispatchHref = user?.role === 'ADMIN' ? '/admin/trips' : '/dispatch/dispatch-board';

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="fixed right-5 bottom-5 z-40 inline-flex h-10 items-center gap-2 rounded-xl border border-slate-700/70 bg-orbit-navy px-4 text-xs font-semibold text-white shadow-[0_10px_28px_-8px_rgba(11,27,51,0.5)] transition-all hover:-translate-y-0.5 hover:bg-[#142c52]"
          aria-label="Open OrbitAI workspace assistant"
        >
          <Layers className="h-3.5 w-3.5 text-emerald-live" aria-hidden="true" />
          <span>OrbitAI</span>
        </button>
      )}

      {open && (
        <div
          className="fo-ai-enter fixed right-3 bottom-3 z-50 flex h-[540px] max-h-[calc(100vh-76px)] w-[calc(100vw-1.5rem)] flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_18px_50px_-14px_rgba(11,27,51,0.3)] sm:right-5 sm:bottom-5 sm:w-[410px]"
          role="dialog"
          aria-label="OrbitAI Operations Hub"
        >
          {/* Header with Tabs */}
          <div className="bg-orbit-navy px-3.5 pt-3 pb-2.5 text-white">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-emerald-live" aria-hidden="true" />
                <div className="leading-tight">
                  <h2 className="font-display text-xs font-semibold tracking-wide">
                    OrbitAI Operations Hub
                  </h2>
                  <p className="text-[10px] text-slate-300">
                    Evidence-backed agents &amp; quick assistant
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-md p-1 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
                aria-label="Close OrbitAI"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-2.5 grid grid-cols-2 rounded-lg bg-white/10 p-0.5">
              <button
                type="button"
                onClick={() => setTab('agents')}
                className={cn(
                  'inline-flex items-center justify-center gap-1.5 rounded-md py-1.5 text-[11px] font-semibold transition-all',
                  tab === 'agents' ? 'bg-white text-orbit-navy' : 'text-slate-200 hover:text-white',
                )}
              >
                <Layers className="h-3 w-3" />
                Agents
              </button>
              <button
                type="button"
                onClick={() => setTab('ask')}
                className={cn(
                  'inline-flex items-center justify-center gap-1.5 rounded-md py-1.5 text-[11px] font-semibold transition-all',
                  tab === 'ask' ? 'bg-white text-orbit-navy' : 'text-slate-200 hover:text-white',
                )}
              >
                <MessageSquareText className="h-3 w-3" />
                Ask Assistant
              </button>
            </div>
          </div>

          {/* AGENTS TAB */}
          {tab === 'agents' && (
            <div className="flex-1 space-y-3 overflow-y-auto bg-[#f6f8fb] p-3">
              {/* Role-specific Agent Launchers */}
              {(canDispatch || canFleet) && (
                <div className={cn('grid gap-2', canDispatch && canFleet ? 'grid-cols-2' : 'grid-cols-1')}>
                  {canDispatch && (
                    <button
                      type="button"
                      disabled={agentBusy !== null}
                      onClick={() => void runAgent('dispatch-fit')}
                      className={cn(
                        'flex items-center justify-between gap-2 rounded-lg border px-3 py-2.5 text-left text-xs transition-all',
                        activeAgentKey === 'dispatch-fit'
                          ? 'border-orbit-navy bg-white ring-1 ring-orbit-navy/15'
                          : 'border-slate-200 bg-white hover:border-slate-300',
                      )}
                    >
                      <span className="inline-flex items-center gap-2 font-semibold text-orbit-navy">
                        <Truck className="h-3.5 w-3.5 text-electric-blue" />
                        Load Fit Agent
                      </span>
                      <RefreshCw
                        className={cn('h-3 w-3 text-slate-400', agentBusy === 'dispatch-fit' && 'animate-spin')}
                      />
                    </button>
                  )}

                  {canFleet && (
                    <button
                      type="button"
                      disabled={agentBusy !== null}
                      onClick={() => void runAgent('maintenance-brief')}
                      className={cn(
                        'flex items-center justify-between gap-2 rounded-lg border px-3 py-2.5 text-left text-xs transition-all',
                        activeAgentKey === 'maintenance-brief'
                          ? 'border-orbit-navy bg-white ring-1 ring-orbit-navy/15'
                          : 'border-slate-200 bg-white hover:border-slate-300',
                      )}
                    >
                      <span className="inline-flex items-center gap-2 font-semibold text-orbit-navy">
                        <Wrench className="h-3.5 w-3.5 text-signal-orange" />
                        Readiness Brief
                      </span>
                      <RefreshCw
                        className={cn('h-3 w-3 text-slate-400', agentBusy === 'maintenance-brief' && 'animate-spin')}
                      />
                    </button>
                  )}
                </div>
              )}

              {isCustomer && (
                <div className="space-y-2 rounded-lg border border-slate-200 bg-white p-3">
                  <p className="text-[11px] font-semibold text-orbit-navy">
                    Delivery Status Brief
                  </p>
                  <div className="flex items-center gap-2">
                    <Select
                      value={customerShipmentId}
                      onChange={(e) => setCustomerShipmentId(e.target.value)}
                      className="h-8.5 text-xs"
                    >
                      {(customerShipmentsQuery.data?.data ?? []).length === 0 ? (
                        <option value="">No shipments found</option>
                      ) : (
                        (customerShipmentsQuery.data?.data ?? []).map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.trackingCode} — {s.dropoffCity}
                          </option>
                        ))
                      )}
                    </Select>
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={!customerShipmentId || agentBusy !== null}
                      onClick={() => void runAgent('delivery-status')}
                    >
                      {agentBusy === 'delivery-status' ? '...' : 'Summarize'}
                    </Button>
                  </div>
                </div>
              )}

              {isDriver && (
                <div className="space-y-2.5 rounded-lg border border-slate-200 bg-white p-4 text-xs">
                  <p className="font-semibold text-orbit-navy">Fast Road Workspace</p>
                  <p className="text-slate-600">
                    Use one-click trip actions for safe on-road updates. Switch to{' '}
                    <strong>Ask Assistant</strong> for quick questions about your trip or licence.
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <Link
                      href="/driver/active-trip"
                      onClick={() => setOpen(false)}
                      className="inline-flex h-8 items-center gap-1 rounded-md bg-orbit-navy px-3 text-[11px] font-semibold text-white"
                    >
                      Active Trip <ArrowRight className="h-3 w-3" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => setTab('ask')}
                      className="inline-flex h-8 items-center rounded-md border border-slate-200 px-3 text-[11px] font-medium text-orbit-navy hover:bg-slate-50"
                    >
                      Ask Assistant
                    </button>
                  </div>
                </div>
              )}

              {agentBusy && <AgentSkeleton />}

              {/* DISPATCH FIT RESULT */}
              {!agentBusy && activeAgentKey === 'dispatch-fit' && dispatchResult && (
                <div className="fo-page-enter space-y-2.5 rounded-lg border border-slate-200 bg-white p-3.5 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span className="font-semibold text-orbit-navy">Dispatch &amp; Load Fit</span>
                    <ModeBadge
                      mode={dispatchResult.mode}
                      provider={dispatchResult.provider}
                      model={dispatchResult.model}
                      cached={dispatchResult.cached}
                    />
                  </div>
                  <p className="leading-relaxed text-slate-700">{dispatchResult.output.summary}</p>

                  {dispatchResult.meta?.topMatch && (
                    <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <p className="text-[10px] font-semibold uppercase tracking-wide text-emerald-text">
                            Recommended Match
                          </p>
                          <p className="font-semibold text-orbit-navy">
                            {dispatchResult.meta.topMatch.vehicleName}
                          </p>
                          <p className="font-mono text-[10px] text-slate-600">
                            {dispatchResult.meta.topMatch.regNo} ·{' '}
                            {dispatchResult.meta.topMatch.remainingWeightKg} kg remaining
                            {dispatchResult.meta.topMatch.driverName
                              ? ` · Driver: ${dispatchResult.meta.topMatch.driverName}`
                              : ''}
                          </p>
                        </div>
                        <span className="rounded-md bg-white px-2 py-1 font-mono text-[11px] font-bold text-emerald-text shadow-xs">
                          {dispatchResult.meta.topMatch.weightUtilizationPct}%
                        </span>
                      </div>
                      <div className="mt-2 flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="secondary"
                          className="h-7 flex-1 text-[11px]"
                          onClick={() => {
                            const m = dispatchResult.meta!.topMatch!;
                            const applied = applyDispatchMatch({
                              vehicleId: m.vehicleId,
                              driverId: m.driverId,
                              vehicleName: m.vehicleName,
                              driverName: m.driverName,
                            });
                            if (applied) {
                              setOpen(false);
                              pushToast({
                                variant: 'success',
                                title: `Applied ${m.vehicleName}`,
                                description: 'Review capacity ring and click Assign Trip.',
                              });
                            } else {
                              setOpen(false);
                            }
                          }}
                        >
                          Apply to Dispatch Board
                        </Button>
                        <Link
                          href={dispatchHref}
                          onClick={() => setOpen(false)}
                          className="inline-flex h-7 items-center rounded-md border border-slate-300 bg-white px-2.5 text-[11px] font-medium text-orbit-navy hover:bg-slate-50"
                        >
                          Open
                        </Link>
                      </div>
                    </div>
                  )}

                  {dispatchResult.meta?.excludedVehicles &&
                    dispatchResult.meta.excludedVehicles.length > 0 && (
                      <div className="space-y-1">
                        <p className="text-[10px] font-semibold uppercase tracking-wide text-muted">
                          Excluded ({dispatchResult.meta.excludedCount})
                        </p>
                        {dispatchResult.meta.excludedVehicles.map((ex) => (
                          <div
                            key={ex.regNo}
                            className="rounded border border-red-100 bg-red-50/50 px-2.5 py-1.5 text-[11px] text-slate-700"
                          >
                            <span className="font-semibold text-orbit-navy">{ex.vehicleName}</span>:{' '}
                            {ex.reasons.join('; ')}
                          </div>
                        ))}
                      </div>
                    )}

                  {dispatchResult.output.suggestions.map((s, idx) => (
                    <div
                      key={`${idx}-${s.evidenceIds.join('-')}`}
                      className="rounded border border-slate-200 bg-canvas px-2.5 py-2 text-[11px] text-slate-800"
                    >
                      <p>{s.text}</p>
                      {renderEvidenceButtons(s, dispatchResult.evidence)}
                    </div>
                  ))}
                  <p className="text-[10px] text-muted">
                    Updated {formatDateTime(dispatchResult.generatedAt)}
                  </p>
                </div>
              )}

              {/* MAINTENANCE BRIEF RESULT */}
              {!agentBusy && activeAgentKey === 'maintenance-brief' && maintResult && (
                <div className="fo-page-enter space-y-2.5 rounded-lg border border-slate-200 bg-white p-3.5 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span className="font-semibold text-orbit-navy">
                      Maintenance &amp; Exceptions
                    </span>
                    <ModeBadge
                      mode={maintResult.mode}
                      provider={maintResult.provider}
                      model={maintResult.model}
                      cached={maintResult.cached}
                    />
                  </div>

                  {maintResult.meta && (
                    <div className="grid grid-cols-3 gap-1.5 text-center">
                      {[
                        { label: 'In Maint.', val: maintResult.meta.inMaintenance },
                        { label: 'Overdue', val: maintResult.meta.overdueServices },
                        { label: 'Missing Info', val: maintResult.meta.missingFields },
                        { label: 'Licences', val: maintResult.meta.expiredOrExpiringLicences },
                        { label: 'Exceptions', val: maintResult.meta.openExceptions },
                        { label: 'Delayed', val: maintResult.meta.delayedShipments },
                      ].map((m) => (
                        <div key={m.label} className="rounded border border-slate-200 bg-canvas py-1.5">
                          <p className="font-mono text-sm font-bold text-orbit-navy">{m.val}</p>
                          <p className="text-[9px] text-muted">{m.label}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  <p className="leading-relaxed text-slate-700">{maintResult.output.summary}</p>

                  {maintResult.output.suggestions.map((s, idx) => (
                    <div
                      key={`${idx}-${s.evidenceIds.join('-')}`}
                      className="rounded border border-slate-200 bg-canvas px-2.5 py-2 text-[11px] text-slate-800"
                    >
                      <p>{s.text}</p>
                      {renderEvidenceButtons(s, maintResult.evidence)}
                    </div>
                  ))}

                  <div className="flex flex-wrap gap-2 pt-1">
                    <Link
                      href={`${fleetHref}/vehicles`}
                      onClick={() => setOpen(false)}
                      className="rounded border border-slate-200 bg-slate-50 px-2.5 py-1 text-[10px] font-medium text-orbit-navy hover:bg-slate-100"
                    >
                      Vehicles →
                    </Link>
                    <Link
                      href={`${fleetHref}/maintenance`}
                      onClick={() => setOpen(false)}
                      className="rounded border border-slate-200 bg-slate-50 px-2.5 py-1 text-[10px] font-medium text-orbit-navy hover:bg-slate-100"
                    >
                      Maintenance →
                    </Link>
                    <Link
                      href={`${fleetHref}/drivers`}
                      onClick={() => setOpen(false)}
                      className="rounded border border-slate-200 bg-slate-50 px-2.5 py-1 text-[10px] font-medium text-orbit-navy hover:bg-slate-100"
                    >
                      Driver Licences →
                    </Link>
                  </div>

                  {maintResult.disclaimer && (
                    <p className="border-t border-slate-100 pt-2 text-[10px] text-muted">
                      {maintResult.disclaimer}
                    </p>
                  )}
                </div>
              )}

              {/* CUSTOMER STATUS RESULT */}
              {!agentBusy && activeAgentKey === 'delivery-status' && customerResult && (
                <div className="fo-page-enter space-y-2.5 rounded-lg border border-slate-200 bg-white p-3.5 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span className="font-semibold text-orbit-navy">Shipment Summary</span>
                    <ModeBadge
                      mode={customerResult.mode}
                      provider={customerResult.provider}
                      model={customerResult.model}
                      cached={customerResult.cached}
                    />
                  </div>
                  <p className="leading-relaxed text-slate-700">{customerResult.output.summary}</p>
                  {customerResult.output.suggestions.map((s, idx) => (
                    <div
                      key={`${idx}-${s.evidenceIds.join('-')}`}
                      className="rounded border border-slate-200 bg-canvas px-2.5 py-2 text-[11px] text-slate-800"
                    >
                      <p>{s.text}</p>
                      {renderEvidenceButtons(s, customerResult.evidence)}
                    </div>
                  ))}
                  <p className="text-[10px] text-muted">
                    Updated {formatDateTime(customerResult.generatedAt)}
                  </p>
                </div>
              )}

              {selectedEvidence && (
                <div className="rounded-lg border border-slate-300 bg-slate-50 p-2.5 text-[11px] text-slate-700">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-semibold text-orbit-navy">
                      Verified Source {selectedEvidence.id}
                      {selectedEvidence.category ? ` · ${selectedEvidence.category}` : ''}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedEvidence(null)}
                      className="text-[10px] text-muted hover:text-orbit-navy"
                    >
                      Hide
                    </button>
                  </div>
                  <p className="mt-1">{selectedEvidence.text}</p>
                </div>
              )}

              {!agentBusy &&
                !dispatchResult &&
                !maintResult &&
                !customerResult &&
                !isDriver && (
                  <p className="rounded-lg border border-dashed border-slate-300 bg-white/70 px-4 py-8 text-center text-xs text-muted">
                    Choose an agent above to inspect live verified evidence and get instant
                    recommendations.
                  </p>
                )}
            </div>
          )}

          {/* ASK ASSISTANT TAB */}
          {tab === 'ask' && (
            <>
              <div ref={scrollRef} className="flex-1 space-y-2.5 overflow-y-auto bg-[#f6f8fb] p-3">
                {messages.map((entry) => (
                  <div
                    key={entry.id}
                    className={entry.sender === 'user' ? 'flex justify-end' : 'flex justify-start'}
                  >
                    <div
                      className={cn(
                        'max-w-[86%] rounded-lg px-3 py-2 text-[13px] leading-snug',
                        entry.sender === 'user'
                          ? 'bg-orbit-navy text-white'
                          : 'border border-slate-200 bg-white text-slate-800 shadow-[0_1px_2px_rgba(15,23,42,0.03)]',
                      )}
                    >
                      <p className="whitespace-pre-wrap">{entry.text}</p>
                      {entry.proposal && (
                        <div className="mt-2 rounded-md border border-slate-200 bg-slate-50 p-2.5 text-xs">
                          <p className="font-semibold text-orbit-navy">{entry.proposal.title}</p>
                          <p className="mt-0.5 text-[11px] text-muted">{entry.proposal.summary}</p>
                          {entry.proposal.status === 'PENDING' ? (
                            <Button
                              size="sm"
                              className="mt-2 h-7 px-2.5 text-[11px]"
                              onClick={() => void confirmProposal(entry.proposal!.id)}
                            >
                              Confirm Draft
                            </Button>
                          ) : (
                            <div className="mt-2 flex flex-wrap items-center gap-2.5 text-[11px]">
                              <p className="inline-flex items-center gap-1 font-medium text-status-success">
                                <CheckCircle2 className="h-3 w-3" /> Confirmed
                              </p>
                              <Link
                                href="/dispatch/dispatch-board"
                                onClick={() => setOpen(false)}
                                className="font-semibold text-electric-blue hover:underline"
                              >
                                Dispatch Board →
                              </Link>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                ))}

                {messages.length === 1 && !sending && quickPrompts.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {quickPrompts.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => void submitPrompt(q)}
                        className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600 transition-colors hover:border-orbit-navy/40 hover:text-orbit-navy"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                )}

                {sending && (
                  <div className="flex justify-start">
                    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-500">
                      Reading live records...
                    </div>
                  </div>
                )}
              </div>

              <div className="border-t border-slate-200 bg-white px-3 pt-2.5 pb-2">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void submitPrompt(input);
                  }}
                  className="flex items-center gap-1.5"
                >
                  <Input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask a question..."
                    className="h-9 rounded-md border-slate-300 bg-white px-2.5 text-[13px] focus:border-orbit-navy"
                    disabled={sending}
                  />
                  <Button
                    type="submit"
                    size="sm"
                    className="h-9 w-9 shrink-0 rounded-md bg-orbit-navy p-0 hover:bg-[#142c52]"
                    disabled={sending || !input.trim()}
                    aria-label="Send message"
                  >
                    <Send className="h-3.5 w-3.5" />
                  </Button>
                </form>
                <p className="mt-1 text-center text-[10px] text-slate-400">
                  Live read-only snapshot · mutations require confirmation.
                </p>
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
}
