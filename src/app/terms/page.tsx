import { PublicFooter, PublicHeader } from '@/components/layout/public-shell';

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-canvas">
      <PublicHeader />
      <main className="mx-auto max-w-3xl px-6 py-14 space-y-4">
        <h1 className="font-display text-3xl font-bold text-orbit-navy">Terms of Service</h1>
        <p className="text-sm text-muted">
          Customers may edit or cancel shipments before dispatch assignment. Once assigned to an
          active trip, package weight and volume are locked and cancellation requests require
          staff review.
        </p>
        <p className="text-sm text-muted">
          Standard deliveries require receiver OTP verification plus photo or signature proof of
          delivery. Online payments become final only after server-to-server gateway verification.
        </p>
      </main>
      <PublicFooter />
    </div>
  );
}
