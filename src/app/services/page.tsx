import { PublicFooter, PublicHeader } from '@/components/layout/public-shell';

const services = [
  {
    name: 'STANDARD Freight',
    summary: 'Reliable scheduled pickup and delivery priced transparently by estimated road distance and billable weight (BDT).',
  },
  {
    name: 'EXPRESS Priority',
    summary: 'Prioritized dispatch allocation for urgent consignments with dedicated OTP-verified handover.',
  },
];

export default function ServicesPage() {
  return (
    <div className="min-h-screen bg-canvas">
      <PublicHeader />
      <main className="mx-auto max-w-4xl px-6 py-14">
        <h1 className="font-display text-3xl font-bold text-orbit-navy">Configured Services</h1>
        <p className="mt-3 text-sm text-muted">
          Only active service tiers configured in the Fleet Orbit pricing engine are listed below.
        </p>
        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          {services.map((svc) => (
            <div key={svc.name} className="rounded-lg border border-border-subtle bg-surface p-6">
              <h2 className="font-display text-xl font-semibold text-orbit-navy">{svc.name}</h2>
              <p className="mt-2 text-sm text-muted">{svc.summary}</p>
            </div>
          ))}
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
