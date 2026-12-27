import { PublicFooter, PublicHeader } from '@/components/layout/public-shell';

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-canvas text-ink">
      <PublicHeader />
      <main className="mx-auto max-w-3xl space-y-8 px-4 py-16 sm:px-6">
        <div className="border-b border-border-subtle pb-6">
          <p className="text-xs font-semibold uppercase tracking-widest text-electric-blue">
            Legal &amp; Trust
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold text-orbit-navy sm:text-4xl">
            Privacy Policy
          </h1>
          <p className="mt-2 text-sm text-muted">Last updated: December 2026</p>
        </div>

        <section className="space-y-3 text-sm leading-relaxed text-muted">
          <h2 className="font-display text-lg font-bold text-orbit-navy">
            1. Shipment &amp; Contact Privacy
          </h2>
          <p>
            Public shipment tracking pages display only delivery milestones and city-level origin
            and destination information. Full street addresses, recipient phone numbers, driver
            contact details, and internal delivery notes are never shown publicly.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed text-muted">
          <h2 className="font-display text-lg font-bold text-orbit-navy">
            2. Live Delivery Location
          </h2>
          <p>
            Exact vehicle location visibility is restricted exclusively to the account holder
            during the final Out for Delivery stage. Outside of active delivery, only scheduled
            milestones are visible to protect route safety and customer privacy.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed text-muted">
          <h2 className="font-display text-lg font-bold text-orbit-navy">
            3. Payments &amp; Account Security
          </h2>
          <p>
            Online payments are handled securely through verified payment gateways. Fleet Orbit
            never stores raw card details on our servers. All account records and delivery
            confirmations are protected under strict access controls.
          </p>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
