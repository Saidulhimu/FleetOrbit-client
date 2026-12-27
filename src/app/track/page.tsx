'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, MapPin, Search, ShieldCheck } from 'lucide-react';
import { PublicFooter, PublicHeader } from '@/components/layout/public-shell';
import { Button, Card, Input } from '@/components/ui/primitives';
import { useAuth } from '@/components/providers/auth-provider';

export default function TrackLookupPage() {
  const [code, setCode] = useState('');
  const router = useRouter();
  const { user, loading } = useAuth();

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
        <section className="relative overflow-hidden bg-orbit-navy py-20 text-white">
          <div className="fo-bg-grid-light absolute inset-0 opacity-60" />
          <div className="relative z-10 mx-auto max-w-3xl px-4 text-center sm:px-6">
            <p className="text-xs font-semibold uppercase tracking-widest text-emerald-live">
              Shipment Tracking
            </p>
            <h1 className="mt-2 font-display text-4xl font-bold sm:text-5xl">
              Track your shipment
            </h1>
            <p className="mt-3 text-sm text-slate-300 sm:text-base">
              Enter your Fleet Orbit tracking code to view live delivery milestones.
            </p>

            <form
              onSubmit={handleSubmit}
              className="mx-auto mt-8 flex max-w-xl flex-col gap-2 rounded-xl bg-white p-2 shadow-2xl sm:flex-row"
            >
              <Input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Enter tracking code (e.g. FO-XXXXXX)"
                className="border-0 font-mono uppercase focus:ring-0"
                aria-label="Tracking code"
              />
              <Button type="submit" size="lg" className="shrink-0">
                <Search className="h-4 w-4" />
                Track Now
              </Button>
            </form>

            {!loading && !user && (
              <p className="mt-5 text-xs text-slate-300">
                Are you a Fleet Orbit customer?{' '}
                <Link href="/login" className="font-semibold text-emerald-live hover:underline">
                  Sign in to view all your active shipments →
                </Link>
              </p>
            )}
          </div>
        </section>

        <section className="mx-auto grid max-w-5xl gap-6 px-4 py-16 sm:grid-cols-3 sm:px-6">
          {[
            {
              icon: Lock,
              title: 'Privacy Protected',
              body: 'Full street addresses, recipient phone numbers, and driver contacts are never shown on public tracking.',
            },
            {
              icon: MapPin,
              title: 'Live Last-Mile Updates',
              body: 'Signed-in customers can follow final delivery progress once a shipment is out for delivery.',
            },
            {
              icon: ShieldCheck,
              title: 'Verified Handover',
              body: 'Delivery closes only after recipient passcode confirmation and digital proof of receipt.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.title} className="rounded-2xl p-6">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-electric-blue">
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="mt-4 font-display text-base font-bold text-orbit-navy">
                  {item.title}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{item.body}</p>
              </Card>
            );
          })}
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
