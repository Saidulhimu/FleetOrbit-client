import { ArrowRight, ShieldCheck, Truck, Waypoints } from 'lucide-react';

const foundationPillars = [
  {
    title: 'Capacity-Aware Dispatch',
    description:
      'Weight (grams) and cargo volume (ml) limits validated inside PostgreSQL transactions before assignment.',
    icon: Truck,
  },
  {
    title: 'Resource Integrity',
    description:
      'Partial unique indexes prevent double-booking a vehicle, driver, or shipment across active trips.',
    icon: ShieldCheck,
  },
  {
    title: 'Controlled Workflows',
    description:
      'Centralized state machines with immutable status history for shipments, trips, and verified payments.',
    icon: Waypoints,
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-canvas text-ink">
      <header className="border-b border-border-subtle bg-orbit-navy text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border-2 border-orbit-accent font-mono text-xs font-bold text-white">
              FO
            </span>
            <span className="font-display text-lg font-semibold tracking-tight">Fleet Orbit</span>
          </div>
          <span className="rounded-full border border-white/20 px-3 py-1 font-mono text-xs text-slate-200">
            Phase 1 · Foundation
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-16">
        <section className="max-w-3xl">
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-signal-orange">
            Vehicle &amp; Delivery Management System
          </p>
          <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-orbit-navy sm:text-5xl">
            Every load, in its right orbit.
          </h1>
          <p className="mt-5 text-base leading-relaxed text-muted sm:text-lg">
            Operations platform for booking shipments, dispatching eligible vehicles and drivers,
            enforcing strict capacity guardrails, and tracking deliveries with verifiable audit
            history.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-2 rounded-md bg-signal-orange px-5 py-2.5 text-sm font-medium text-white">
              Workspace Ready
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="font-mono text-xs text-muted">
              Next milestone: Authentication &amp; 5-role RBAC (Phase 2)
            </span>
          </div>
        </section>

        <section className="mt-16 grid gap-6 md:grid-cols-3" aria-label="Core architecture pillars">
          {foundationPillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <article
                key={pillar.title}
                className="rounded-lg border border-border-subtle bg-surface p-6"
              >
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-md bg-orbit-navy text-white">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h2 className="mt-4 font-display text-lg font-semibold text-orbit-navy">
                  {pillar.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-muted">{pillar.description}</p>
              </article>
            );
          })}
        </section>
      </main>

      <footer className="border-t border-border-subtle bg-surface">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-6 py-5 text-xs text-muted">
          <span>Fleet Orbit · Single-company fleet operations</span>
          <span className="font-mono">Currency: BDT (paisa integer precision)</span>
        </div>
      </footer>
    </div>
  );
}
