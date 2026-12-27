import { PublicFooter, PublicHeader } from '@/components/layout/public-shell';

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-canvas text-ink">
      <PublicHeader />
      <main className="mx-auto max-w-3xl space-y-8 px-4 py-16 sm:px-6">
        <div className="border-b border-border-subtle pb-6">
          <p className="text-xs font-semibold uppercase tracking-widest text-electric-blue">
            Legal &amp; Trust
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold text-orbit-navy sm:text-4xl">
            Terms of Service
          </h1>
          <p className="mt-2 text-sm text-muted">Last updated: December 2026</p>
        </div>

        <section className="space-y-3 text-sm leading-relaxed text-muted">
          <h2 className="font-display text-lg font-bold text-orbit-navy">
            1. Bookings &amp; Cancellations
          </h2>
          <p>
            Shipments may be updated or cancelled before a vehicle and driver are dispatched. Once
            your consignment is assigned to an active route, weight, dimensions, and cancellation
            requests are coordinated through our operations desk.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed text-muted">
          <h2 className="font-display text-lg font-bold text-orbit-navy">
            2. Pricing &amp; Payment Confirmation
          </h2>
          <p>
            All shipment quotes are calculated in Bangladeshi Taka (BDT) based on route distance,
            actual weight, and cargo volume. Confirmed bookings lock in the quoted rate regardless
            of future tariff adjustments. Online payments are marked paid once confirmed by our
            payment partner.
          </p>
        </section>

        <section className="space-y-3 text-sm leading-relaxed text-muted">
          <h2 className="font-display text-lg font-bold text-orbit-navy">
            3. Verified Delivery Handover
          </h2>
          <p>
            To protect both sender and receiver, deliveries are completed upon one-time passcode
            verification along with photo or signature confirmation. Digital delivery receipts and
            invoices are made available immediately inside your account.
          </p>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
