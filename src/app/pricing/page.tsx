import { PublicFooter, PublicHeader } from '@/components/layout/public-shell';

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-canvas">
      <PublicHeader />
      <main className="mx-auto max-w-4xl px-6 py-14">
        <h1 className="font-display text-3xl font-bold text-orbit-navy">Pricing Policy (BDT)</h1>
        <p className="mt-3 text-sm text-muted">
          All shipment quotes are calculated authoritatively on the server in integer paisa and
          saved as an immutable snapshot at booking time.
        </p>
        <div className="mt-8 rounded-lg border border-border-subtle bg-surface p-6 space-y-3 text-sm text-ink">
          <p>
            <strong>Billable weight:</strong> Greater of actual package weight (grams) or
            dimensional weight (<code>ceil(volumeMl / dimDivisor)</code>, default divisor{' '}
            <code>5</code> = 5,000 ml per kg).
          </p>
          <p>
            <strong>Estimated distance:</strong> Great-circle Haversine distance multiplied by{' '}
            <code>1.3</code> to approximate road distance.
          </p>
          <p className="font-mono text-xs text-muted">
            totalPaisa = baseFeePaisa + ceil(estimatedDistanceM * perKmPaisa / 1000) +
            ceil(billableWeightG * perKgPaisa / 1000)
          </p>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
