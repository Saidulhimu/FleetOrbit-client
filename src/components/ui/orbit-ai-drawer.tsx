'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  ChevronRight,
  FileText,
  Loader2,
  MessageSquare,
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
  ADMIN: ['Vehicles in maintenance', 'Unassigned shipments', 'Expired licences'],
  DISPATCHER: ['Vehicles in maintenance', 'Unassigned shipments', 'Available drivers'],
  FLEET_MANAGER: ['Overdue service alerts', 'Missing vehicle records', 'Expiring licences'],
  DRIVER: ['Active trip status', 'Licence expiry'],
  CUSTOMER: ['Latest shipment status', 'Payment status'],
};

function StatusTag({
  mode,
  model,
  cached,
}: {
  mode: 'live' | 'fallback';
  model?: string;
  cached?: boolean;
}) {
  const isLive = mode === 'live';
  return (
    <span className="inline-flex items-center gap-1.5 text-[10px] font-medium text-slate-500">
      <span
        className={cn('h-1.5 w-1.5 rounded-full', isLive ? 'bg-emerald-600' : 'bg-slate-400')}
      />
      {isLive ? (model ? `Live · ${model}` : 'Live') : 'Fallback · DB records'}
      {cached ? ' · cached' : ''}
    </span>
  );
}

/**
 * Clean, light, content-hugging OrbitAI assistant panel matching the rest
 * of the FleetOrbit workspace without heavy dark chrome or empty voids.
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
      text: 'Ask about your shipments, vehicles, maintenance, or licence status.',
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
  const [showAllFacts, setShowAllFacts] = useState(false);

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
        const msg = getErrorMessage(error);
        const isAuthError = /auth|sign in|unauthenticated|session/i.test(msg);
        pushToast({
          variant: 'error',
          title: isAuthError ? 'Session expired' : 'Could not run check',
          description: isAuthError
            ? 'Please sign out and sign in again to continue using OrbitAI.'
            : msg,
        });
      } finally {
        setAgentBusy(null);
      }
    },
    [customerShipmentId, pushToast],
  );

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
      const msg = getErrorMessage(error);
      const isAuthError = /auth|sign in|unauthenticated|session/i.test(msg);
      pushToast({
        variant: 'error',
        title: isAuthError ? 'Session expired' : 'OrbitAI unavailable',
        description: isAuthError
          ? 'Please sign out and sign in again to continue using OrbitAI.'
          : msg,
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
                'inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 font-mono text-[10px] transition-colors',
                isActive
                  ? 'bg-orbit-navy text-white'
                  : 'bg-slate-200/70 text-slate-600 hover:bg-slate-300/70 hover:text-orbit-navy',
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

  const hasResult =
    (activeAgentKey === 'dispatch-fit' && Boolean(dispatchResult)) ||
    (activeAgentKey === 'maintenance-brief' && Boolean(maintResult)) ||
    (activeAgentKey === 'delivery-status' && Boolean(customerResult));

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="fixed right-5 bottom-5 z-40 inline-flex h-9 items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-orbit-navy shadow-sm transition-colors hover:bg-slate-50"
          aria-label="Open OrbitAI"
        >
          <MessageSquare className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
          <span>OrbitAI</span>
        </button>
      )}

      {open && (
        <div
          className={cn(
            'fo-ai-enter fixed right-4 bottom-4 z-50 flex w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_12px_36px_-10px_rgba(15,23,42,0.18)] sm:right-5 sm:bottom-5 sm:w-[390px]',
            tab === 'ask' ? 'h-[440px] max-h-[calc(100vh-80px)]' : 'max-h-[calc(100vh-80px)]',
          )}
          role="dialog"
          aria-label="OrbitAI"
        >
          {/* Minimal Light Header */}
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-2.5">
            <span className="font-display text-sm font-semibold text-orbit-navy">OrbitAI</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-orbit-navy"
              aria-label="Close OrbitAI"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Clean Underline Tabs */}
          <div className="flex border-b border-slate-200 px-4">
            <button
              type="button"
              onClick={() => setTab('agents')}
              className={cn(
                '-mb-px mr-5 border-b-2 py-2 text-xs font-semibold transition-colors',
                tab === 'agents'
                  ? 'border-orbit-navy text-orbit-navy'
                  : 'border-transparent text-slate-500 hover:text-orbit-navy',
              )}
            >
              Tools
            </button>
            <button
              type="button"
              onClick={() => setTab('ask')}
              className={cn(
                '-mb-px border-b-2 py-2 text-xs font-semibold transition-colors',
                tab === 'ask'
                  ? 'border-orbit-navy text-orbit-navy'
                  : 'border-transparent text-slate-500 hover:text-orbit-navy',
              )}
            >
              Chat
            </button>
          </div>

          {/* TOOLS TAB */}
          {tab === 'agents' && (
            <div className="flex-1 space-y-3 overflow-y-auto p-3.5">
              {/* Compact Command Rows */}
              {(canDispatch || canFleet) && (
                <div className="divide-y divide-slate-200 overflow-hidden rounded-lg border border-slate-200 bg-white">
                  {canDispatch && (
                    <button
                      type="button"
                      disabled={agentBusy !== null}
                      onClick={() => void runAgent('dispatch-fit')}
                      className="flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left transition-colors hover:bg-slate-50 disabled:opacity-60"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <Truck className="h-4 w-4 shrink-0 text-slate-500" />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-orbit-navy">Check load fit</p>
                          <p className="truncate text-[11px] text-slate-500">
                            Match eligible vehicle &amp; driver for unassigned loads
                          </p>
                        </div>
                      </div>
                      {agentBusy === 'dispatch-fit' ? (
                        <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-slate-400" />
                      ) : (
                        <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      )}
                    </button>
                  )}

                  {canFleet && (
                    <button
                      type="button"
                      disabled={agentBusy !== null}
                      onClick={() => void runAgent('maintenance-brief')}
                      className="flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left transition-colors hover:bg-slate-50 disabled:opacity-60"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <Wrench className="h-4 w-4 shrink-0 text-slate-500" />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-orbit-navy">
                            Maintenance &amp; readiness
                          </p>
                          <p className="truncate text-[11px] text-slate-500">
                            Overdue service, missing fields &amp; expiring licences
                          </p>
                        </div>
                      </div>
                      {agentBusy === 'maintenance-brief' ? (
                        <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-slate-400" />
                      ) : (
                        <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      )}
                    </button>
                  )}
                </div>
              )}

              {isCustomer && (
                <div className="space-y-2 rounded-lg border border-slate-200 p-3">
                  <p className="text-xs font-semibold text-orbit-navy">Delivery summary</p>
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
                      {agentBusy === 'delivery-status' ? '...' : 'Run'}
                    </Button>
                  </div>
                </div>
              )}

              {isDriver && (
                <div className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs">
                  <p className="text-slate-600">Use Active Trip for fast on-road updates.</p>
                  <Link
                    href="/driver/active-trip"
                    onClick={() => setOpen(false)}
                    className="inline-flex shrink-0 items-center gap-1 font-semibold text-orbit-navy hover:underline"
                  >
                    Open <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              )}

              {/* Active Result Area */}
              {agentBusy && (
                <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs text-slate-600">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-slate-500" />
                  Checking live records...
                </div>
              )}

              {!agentBusy && hasResult && activeAgentKey === 'dispatch-fit' && dispatchResult && (
                <div className="fo-page-enter space-y-2.5 border-t border-slate-200 pt-3 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-orbit-navy">Load Fit Result</span>
                    <StatusTag
                      mode={dispatchResult.mode}
                      model={dispatchResult.model}
                      cached={dispatchResult.cached}
                    />
                  </div>
                  <p className="leading-relaxed text-slate-700">{dispatchResult.output.summary}</p>

                  {dispatchResult.meta?.topMatch && (
                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-orbit-navy">
                            {dispatchResult.meta.topMatch.vehicleName}
                          </p>
                          <p className="font-mono text-[10px] text-slate-500">
                            {dispatchResult.meta.topMatch.remainingWeightKg} kg free
                            {dispatchResult.meta.topMatch.driverName
                              ? ` · ${dispatchResult.meta.topMatch.driverName}`
                              : ''}
                          </p>
                        </div>
                        <span className="shrink-0 font-mono text-xs font-semibold text-emerald-text">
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
                            setOpen(false);
                            if (applied) {
                              pushToast({
                                variant: 'success',
                                title: `Selected ${m.vehicleName}`,
                                description: 'Review load gauge and click Assign Trip.',
                              });
                            }
                          }}
                        >
                          Apply to Board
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
                        <p className="text-[10px] font-medium uppercase tracking-wide text-slate-500">
                          Excluded ({dispatchResult.meta.excludedCount})
                        </p>
                        {dispatchResult.meta.excludedVehicles.map((ex) => (
                          <p key={ex.regNo} className="text-[11px] text-slate-600">
                            <span className="font-medium text-orbit-navy">{ex.vehicleName}:</span>{' '}
                            {ex.reasons.join('; ')}
                          </p>
                        ))}
                      </div>
                    )}

                  <ul className="space-y-1.5">
                    {dispatchResult.output.suggestions.map((s, idx) => (
                      <li
                        key={`${idx}-${s.evidenceIds.join('-')}`}
                        className="rounded-md bg-slate-50 px-2.5 py-2 text-[11px] text-slate-700"
                      >
                        <p>{s.text}</p>
                        {renderEvidenceButtons(s, dispatchResult.evidence)}
                      </li>
                    ))}
                  </ul>
                  <p className="text-[10px] text-slate-400">
                    {formatDateTime(dispatchResult.generatedAt)}
                  </p>
                </div>
              )}

              {!agentBusy && hasResult && activeAgentKey === 'maintenance-brief' && maintResult && (
                <div className="fo-page-enter space-y-2.5 border-t border-slate-200 pt-3 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-orbit-navy">Readiness Summary</span>
                    <StatusTag
                      mode={maintResult.mode}
                      model={maintResult.model}
                      cached={maintResult.cached}
                    />
                  </div>

                  {maintResult.meta && (
                    <div className="grid grid-cols-3 gap-1.5 text-center">
                      {[
                        { label: 'In Maint.', val: maintResult.meta.inMaintenance },
                        { label: 'Overdue', val: maintResult.meta.overdueServices },
                        { label: 'Missing', val: maintResult.meta.missingFields },
                        { label: 'Licences', val: maintResult.meta.expiredOrExpiringLicences },
                        { label: 'Exceptions', val: maintResult.meta.openExceptions },
                        { label: 'Delayed', val: maintResult.meta.delayedShipments },
                      ].map((m) => (
                        <div key={m.label} className="rounded-md bg-slate-50 py-1.5">
                          <p className="font-mono text-sm font-semibold text-orbit-navy">{m.val}</p>
                          <p className="text-[9px] text-slate-500">{m.label}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  <p className="leading-relaxed text-slate-700">{maintResult.output.summary}</p>

                  <ul className="space-y-1.5">
                    {maintResult.output.suggestions.map((s, idx) => (
                      <li
                        key={`${idx}-${s.evidenceIds.join('-')}`}
                        className="rounded-md bg-slate-50 px-2.5 py-2 text-[11px] text-slate-700"
                      >
                        <p>{s.text}</p>
                        {renderEvidenceButtons(s, maintResult.evidence)}
                      </li>
                    ))}
                  </ul>

                  <div className="flex flex-wrap gap-3 pt-1 text-[11px] font-medium">
                    <Link
                      href={`${fleetHref}/vehicles`}
                      onClick={() => setOpen(false)}
                      className="text-electric-blue hover:underline"
                    >
                      Vehicles →
                    </Link>
                    <Link
                      href={`${fleetHref}/maintenance`}
                      onClick={() => setOpen(false)}
                      className="text-electric-blue hover:underline"
                    >
                      Maintenance →
                    </Link>
                    <Link
                      href={`${fleetHref}/drivers`}
                      onClick={() => setOpen(false)}
                      className="text-electric-blue hover:underline"
                    >
                      Driver Licences →
                    </Link>
                  </div>

                  {maintResult.disclaimer && (
                    <p className="border-t border-slate-100 pt-2 text-[10px] text-slate-400">
                      {maintResult.disclaimer}
                    </p>
                  )}
                </div>
              )}

              {!agentBusy && hasResult && activeAgentKey === 'delivery-status' && customerResult && (
                <div className="fo-page-enter space-y-2.5 border-t border-slate-200 pt-3 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-orbit-navy">Shipment Summary</span>
                    <StatusTag
                      mode={customerResult.mode}
                      model={customerResult.model}
                      cached={customerResult.cached}
                    />
                  </div>
                  <p className="leading-relaxed text-slate-700">{customerResult.output.summary}</p>
                  <ul className="space-y-1.5">
                    {customerResult.output.suggestions.map((s, idx) => (
                      <li
                        key={`${idx}-${s.evidenceIds.join('-')}`}
                        className="rounded-md bg-slate-50 px-2.5 py-2 text-[11px] text-slate-700"
                      >
                        <p>{s.text}</p>
                        {renderEvidenceButtons(s, customerResult.evidence)}
                      </li>
                    ))}
                  </ul>
                  <p className="text-[10px] text-slate-400">
                    {formatDateTime(customerResult.generatedAt)}
                  </p>
                </div>
              )}

              {selectedEvidence && (
                <div className="rounded-md border border-slate-200 bg-slate-50 p-2.5 text-[11px] text-slate-700">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-semibold text-orbit-navy">
                      Source {selectedEvidence.id}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedEvidence(null)}
                      className="text-[10px] text-slate-500 hover:text-orbit-navy"
                    >
                      Close
                    </button>
                  </div>
                  <p className="mt-1">{selectedEvidence.text}</p>
                </div>
              )}

              {!agentBusy &&
                hasResult &&
                (() => {
                  const activeFacts =
                    activeAgentKey === 'dispatch-fit'
                      ? (dispatchResult?.evidence ?? [])
                      : activeAgentKey === 'maintenance-brief'
                        ? (maintResult?.evidence ?? [])
                        : (customerResult?.evidence ?? []);
                  if (activeFacts.length === 0) return null;
                  return (
                    <div className="border-t border-slate-200 pt-2">
                      <button
                        type="button"
                        onClick={() => setShowAllFacts((prev) => !prev)}
                        className="text-[11px] font-medium text-slate-600 hover:text-orbit-navy hover:underline"
                      >
                        {showAllFacts
                          ? 'Hide verified facts'
                          : `View all verified facts (${activeFacts.length})`}
                      </button>
                      {showAllFacts && (
                        <ul className="mt-2 space-y-1">
                          {activeFacts.map((ev) => (
                            <li
                              key={ev.id}
                              className="rounded border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] text-slate-700"
                            >
                              <span className="mr-1.5 font-mono font-semibold text-orbit-navy">
                                {ev.id}
                              </span>
                              {ev.text}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  );
                })()}
            </div>
          )}

          {/* CHAT TAB */}
          {tab === 'ask' && (
            <>
              <div ref={scrollRef} className="flex-1 space-y-2.5 overflow-y-auto bg-slate-50/70 p-3">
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
                          : 'border border-slate-200 bg-white text-slate-800',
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
                            <Link
                              href="/dispatch/dispatch-board"
                              onClick={() => setOpen(false)}
                              className="mt-2 inline-block text-[11px] font-semibold text-electric-blue hover:underline"
                            >
                              Open Dispatch Board →
                            </Link>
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
                        className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] text-slate-600 transition-colors hover:border-slate-300 hover:text-orbit-navy"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                )}

                {sending && (
                  <div className="flex items-center gap-1.5 text-xs text-slate-500">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Thinking...
                  </div>
                )}
              </div>

              <div className="border-t border-slate-200 bg-white p-2.5">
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
                    className="h-8.5 rounded-md border-slate-300 bg-white px-2.5 text-[13px]"
                    disabled={sending}
                  />
                  <Button
                    type="submit"
                    size="sm"
                    className="h-8.5 w-8.5 shrink-0 rounded-md bg-orbit-navy p-0 hover:bg-[#142c52]"
                    disabled={sending || !input.trim()}
                    aria-label="Send message"
                  >
                    <Send className="h-3.5 w-3.5" />
                  </Button>
                </form>
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
}
