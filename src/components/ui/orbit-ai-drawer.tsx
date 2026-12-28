'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Bot, CheckCircle2, Send, Sparkles, X } from 'lucide-react';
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

/**
 * Role-scoped OrbitAI drawer. AI proposals are strictly advisory and require
 * explicit human confirmation before dispatch actions execute (BR-20).
 */
export function OrbitAiDrawer() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [conversationId, setConversationId] = useState<string | undefined>();
  const [messages, setMessages] = useState<ChatEntry[]>([
    {
      id: 'welcome',
      sender: 'assistant',
      text: 'Ask OrbitAI about your role-scoped shipments, fleet readiness, or dispatch load proposals.',
    },
  ]);
  const [sending, setSending] = useState(false);
  const { pushToast } = useToast();

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false);
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    const prompt = input.trim();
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
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed right-5 bottom-5 z-40 inline-flex items-center gap-2 rounded-full bg-orbit-navy px-4 py-2.5 text-sm font-medium text-white shadow-lg transition-transform hover:-translate-y-0.5 hover:bg-slate-800"
        aria-label="Open OrbitAI assistant"
      >
        <Sparkles className="h-4 w-4 text-orbit-accent" aria-hidden="true" />
        <span>OrbitAI</span>
      </button>

      {open && (
        <div
          className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-border-subtle bg-surface shadow-2xl"
          role="dialog"
          aria-label="OrbitAI Assistant"
        >
          <div className="flex items-center justify-between border-b border-border-subtle bg-orbit-navy px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              <Bot className="h-5 w-5 text-orbit-accent" />
              <div>
                <h2 className="font-display text-sm font-semibold">OrbitAI Assistant</h2>
                <p className="text-[11px] text-slate-300">Advisory only · Human confirmation required</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded p-1 text-slate-300 hover:bg-white/10 hover:text-white"
              aria-label="Close OrbitAI"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            {messages.map((entry) => (
              <div key={entry.id} className={entry.sender === 'user' ? 'flex justify-end' : 'flex justify-start'}>
                <div
                  className={`max-w-[88%] rounded-lg px-3.5 py-2.5 text-sm ${
                    entry.sender === 'user'
                      ? 'bg-orbit-navy text-white'
                      : 'border border-border-subtle bg-canvas text-ink'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{entry.text}</p>
                  {entry.proposal && (
                    <div className="mt-3 rounded-md border border-amber-200 bg-surface p-3 text-xs">
                      <p className="font-semibold text-orbit-navy">{entry.proposal.title}</p>
                      <p className="mt-1 text-muted">{entry.proposal.summary}</p>
                      {entry.proposal.status === 'PENDING' ? (
                        <Button
                          size="sm"
                          className="mt-2"
                          onClick={() => void confirmProposal(entry.proposal!.id)}
                        >
                          Confirm Proposal
                        </Button>
                      ) : (
                        <div className="mt-2 flex flex-wrap items-center gap-3">
                          <p className="inline-flex items-center gap-1 font-medium text-status-success">
                            <CheckCircle2 className="h-3.5 w-3.5" /> Confirmed
                          </p>
                          <Link
                            href="/dispatch/dispatch-board"
                            onClick={() => setOpen(false)}
                            className="font-semibold text-electric-blue hover:underline"
                          >
                            Open Dispatch Board →
                          </Link>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={(e) => void handleSend(e)} className="flex gap-2 border-t border-border-subtle p-3">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about shipments, capacity, or maintenance..."
              disabled={sending}
            />
            <Button type="submit" disabled={sending || !input.trim()} aria-label="Send message">
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      )}
    </>
  );
}
