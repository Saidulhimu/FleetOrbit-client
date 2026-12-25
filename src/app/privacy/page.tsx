import { PublicFooter, PublicHeader } from '@/components/layout/public-shell';

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-canvas">
      <PublicHeader />
      <main className="mx-auto max-w-3xl px-6 py-14 space-y-4">
        <h1 className="font-display text-3xl font-bold text-orbit-navy">Privacy Policy</h1>
        <p className="text-sm text-muted">
          Public shipment tracking exposes status milestones and city-level origin/destination only.
          Full street addresses, receiver phone numbers, driver phone numbers, and internal notes
          are never revealed publicly.
        </p>
        <p className="text-sm text-muted">
          Precise vehicle GPS coordinates are shared with the owning customer only during the
          approved last-mile delivery stage (<code>OUT_FOR_DELIVERY</code>). Simulated demo GPS
          points are explicitly labelled <code>SIMULATED</code>.
        </p>
      </main>
      <PublicFooter />
    </div>
  );
}
