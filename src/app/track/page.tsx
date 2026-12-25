'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, MapPin, Search, ShieldCheck } from 'lucide-react';
import { PublicFooter, PublicHeader } from '@/components/layout/public-shell';
import { Button, Card, Input } from '@/components/ui/primitives';

export default function TrackLookupPage() {
  const [code, setCode] = useState('');
  const router = useRouter();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const normalized = code.trim().toUpperCase();
    if (!normalized) return;
    router.push(`/track/${encodeURIComponent(normalized)}`);
  }

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <PublicHeader />
      <main>
        <section className="bg-orbit-navy py-16 text-white">
          <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-live">
              Privacy-Safe Public Tracking
            </p>
            <h1 className="mt-2 font-display text-4xl font-bold">Track your shipment</h1>
            <p className="mt-3 text-sm text-slate-300 sm:text-base">
              Enter your unique Fleet Orbit tracking code to inspect real-time status milestones.
            </p>

            <form
              onSubmit={handleSubmit}
              className="mx-auto mt-8 flex max-w-xl flex-col gap-2 rounded-xl bg-white p-2 shadow-xl sm:flex-row"
            >
              <Input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="e.g. FO-DEMO-700KG-A"
                className="border-0 font-mono uppercase focus:ring-0"
                aria-label="Tracking code"
              />
              <Button type="submit" size="lg" className="shrink-0">
                <Search className="h-4 w-4" />
                Track Now
              </Button>
            </form>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-300">
              <span>Try seeded demo code:</span>
              <button
                type="button"
                onClick={() => setCode('FO-DEMO-700KG-A')}
                className="rounded-full border border-white/25 bg-white/10 px-3 py-1 font-mono text-xs hover:bg-white/20"
              >
                FO-DEMO-700KG-A
              </button>
              <button
                type="button"
                onClick={() => setCode('FO-DEMO-500KG-B')}
                className="rounded-full border border-white/25 bg-white/10 px-3 py-1 font-mono text-xs hover:bg-white/20"
              >
                FO-DEMO-500KG-B
              </button>
            </div>
          </div>
        </section>

        <section className="mx-auto grid max-w-5xl gap-6 px-4 py-16 sm:grid-cols-3 sm:px-6">
          {[
            { icon: Lock, title: 'Zero PII Leakage', body: 'Full street addresses, receiver phone, and driver contacts are never shown on public tracking.' },
            { icon: MapPin, title: 'Last-Mile Privacy Gate', body: 'Signed-in customers see precise GPS markers only during OUT_FOR_DELIVERY.' },
            { icon: ShieldCheck, title: 'Rate-Limited Lookup', body: 'Opaque non-sequential tracking codes protected by strict API rate limiting.' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.title}>
                <Icon className="h-6 w-6 text-signal-orange" />
                <h2 className="mt-3 font-display text-base font-bold text-orbit-navy">{item.title}</h2>
                <p className="mt-1.5 text-sm text-muted">{item.body}</p>
              </Card>
            );
          })}
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
