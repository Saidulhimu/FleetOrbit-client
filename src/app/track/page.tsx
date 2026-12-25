'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';
import { PublicFooter, PublicHeader } from '@/components/layout/public-shell';
import { Button, Input } from '@/components/ui/primitives';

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
    <div className="min-h-screen bg-canvas">
      <PublicHeader />
      <main className="mx-auto max-w-xl px-6 py-20">
        <h1 className="font-display text-3xl font-bold text-orbit-navy">Track a Shipment</h1>
        <p className="mt-2 text-sm text-muted">
          Enter your opaque Fleet Orbit tracking code for privacy-safe status milestones.
        </p>
        <form onSubmit={handleSubmit} className="mt-6 flex gap-2">
          <Input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="e.g. FO-DEMO-700KG-A"
            className="font-mono uppercase"
            aria-label="Tracking code"
          />
          <Button type="submit">
            <Search className="h-4 w-4" />
            Track
          </Button>
        </form>
      </main>
      <PublicFooter />
    </div>
  );
}
