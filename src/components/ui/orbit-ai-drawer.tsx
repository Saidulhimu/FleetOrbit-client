'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, MessageSquareText, Send, X } from 'lucide-react';
import { apiRequest } from '@/lib/api-client';
import { Button, Input } from './primitives';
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

const QUICK_PROMPTS = [
  'Active shipments summary',
  'Vehicles in maintenance',
  'Suggest dispatch plan',
];

/**
 * Compact, bottom-right OrbitAI popover widget. Proposals remain strictly
 * advisory and require explicit human confirmation before execution (BR-20).
 */
export function OrbitAiDrawer() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [conversationId, setConversationId] = useState<string | undefined>();
  const [messages, setMessages] = useState<ChatEntry[]>([
    {
      id: 'welcome',
      sender: 'assistant',
      text: 'How can I help? Ask about shipments, fleet status, or draft load proposals.',
    },
  ]);
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const { pushToast } = useToast();

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false);
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open]);

  useEffect(() => {
    if (open && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open, sending]);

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
        description: error instanceof Error ? error.message : 'Request failed.',
      });
    } finally {
      setSending(false);
    }
  }

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    await submitPrompt(input);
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
        description: 'Open Dispatch Board to execute the validated trip assignment.',
      });
    } catch (error) {
      pushToast({
        variant: 'error',
        title: 'Could not confirm proposal',
        description: error instanceof Error ? error.message : 'Request failed.',
      });
    }
  }

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="fixed right-5 bottom-5 z-40 inline-flex h-9 items-center gap-2 rounded-lg border border-slate-700/70 bg-orbit-navy px-3.5 text-xs font-medium text-white shadow-[0_6px_20px_-6px_rgba(11,27,51,0.45)] transition-colors hover:bg-[#142c52]"
          aria-label="Open OrbitAI assistant"
        >
          <MessageSquareText className="h-3.5 w-3.5 text-slate-300" aria-hidden="true" />
          <span>OrbitAI</span>
        </button>
      )}

      {open && (
        <div
          className="fixed right-4 bottom-4 z-50 flex h-[430px] max-h-[calc(100vh-88px)] w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_14px_40px_-10px_rgba(11,27,51,0.24)] sm:right-5 sm:bottom-5 sm:w-[350px]"
          role="dialog"
          aria-label="OrbitAI Operations Helper"
        >
          {/* Compact header */}
          <div className="flex items-center justify-between border-b border-slate-200 bg-orbit-navy px-3.5 py-2.5 text-white">
            <div className="flex items-center gap-2">
              <MessageSquareText className="h-4 w-4 text-slate-300" aria-hidden="true" />
              <div className="leading-tight">
                <h2 className="font-display text-xs font-semibold tracking-wide">OrbitAI</h2>
                <p className="text-[10px] text-slate-300">Operations assistant</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-md p-1 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
              aria-label="Close OrbitAI"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 space-y-2.5 overflow-y-auto bg-[#f8fafc] p-3">
            {messages.map((entry) => (
              <div
                key={entry.id}
                className={entry.sender === 'user' ? 'flex justify-end' : 'flex justify-start'}
              >
                <div
                  className={`max-w-[86%] rounded-lg px-3 py-2 text-[13px] leading-snug ${
                    entry.sender === 'user'
                      ? 'bg-orbit-navy text-white'
                      : 'border border-slate-200/80 bg-white text-slate-800 shadow-[0_1px_2px_rgba(15,23,42,0.03)]'
                  }`}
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

            {messages.length === 1 && !sending && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {QUICK_PROMPTS.map((q) => (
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
                <div className="rounded-lg border border-slate-200/80 bg-white px-3 py-2 text-xs text-slate-500">
                  Checking live data...
                </div>
              </div>
            )}
          </div>

          {/* Composer */}
          <div className="border-t border-slate-200 bg-white px-3 pt-2.5 pb-2">
            <form onSubmit={(e) => void handleSend(e)} className="flex items-center gap-1.5">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask a question..."
                className="h-8.5 rounded-md border-slate-300 bg-white px-2.5 text-[13px] focus:border-orbit-navy"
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
            <p className="mt-1.5 text-center text-[10px] text-slate-400">
              Advisory only — confirm actions before dispatch.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
