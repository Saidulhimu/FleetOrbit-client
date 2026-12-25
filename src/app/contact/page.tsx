import { PublicFooter, PublicHeader } from '@/components/layout/public-shell';

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-canvas">
      <PublicHeader />
      <main className="mx-auto max-w-3xl px-6 py-14">
        <h1 className="font-display text-3xl font-bold text-orbit-navy">Contact Operations</h1>
        <p className="mt-3 text-sm text-muted">
          Existing customers can open a tracked support ticket directly inside the Customer
          Dashboard for shipment-specific inquiries.
        </p>
        <div className="mt-6 rounded-lg border border-border-subtle bg-surface p-6 space-y-2 text-sm">
          <p><strong>Dispatch Desk:</strong> dispatch@fleetorbit.local</p>
          <p><strong>Customer Support:</strong> support@fleetorbit.local</p>
          <p><strong>Operating Region:</strong> Configured single-company hubs (BDT)</p>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
