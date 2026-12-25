import { PublicFooter, PublicHeader } from '@/components/layout/public-shell';

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-canvas">
      <PublicHeader />
      <main className="mx-auto max-w-4xl px-6 py-14">
        <h1 className="font-display text-3xl font-bold text-orbit-navy">About Fleet Orbit</h1>
        <p className="mt-4 text-base leading-relaxed text-muted">
          Fleet Orbit is a single-company vehicle and delivery management platform engineered to
          eliminate common logistics failures: overloaded vehicles, double-booked drivers,
          unauthorized data exposure, unverified deliveries, and duplicate payment processing.
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-border-subtle bg-surface p-5">
            <h2 className="font-display text-lg font-semibold text-orbit-navy">Operational Integrity</h2>
            <p className="mt-2 text-sm text-muted">
              Every shipment assignment, capacity check, and status transition executes inside
              validated PostgreSQL transactions with immutable audit trails.
            </p>
          </div>
          <div className="rounded-lg border border-border-subtle bg-surface p-5">
            <h2 className="font-display text-lg font-semibold text-orbit-navy">Role-Scoped Access</h2>
            <p className="mt-2 text-sm text-muted">
              Dedicated workspaces serve Admins, Dispatchers, Fleet Managers, Drivers, and
              Customers with strict backend ownership enforcement.
            </p>
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
