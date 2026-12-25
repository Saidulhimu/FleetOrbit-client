import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  MapPin,
  ShieldCheck,
  Truck,
  Zap,
} from 'lucide-react';
import { PublicFooter, PublicHeader } from '@/components/layout/public-shell';

const tiers = [
  {
    name: 'STANDARD Freight',
    badge: 'Cost-Effective',
    icon: Truck,
    summary:
      'Scheduled single-company dispatch across configured hubs with full capacity verification, milestone timeline, and OTP handover.',
    features: [
      'Server-calculated BDT quote snapshot',
      'Weight (kg) & volumetric (L) protection',
      'Cash on Delivery (COD) or SSLCommerz online payment',
      'Privacy-safe public milestone tracking',
      '6-digit OTP + photo/signature proof of delivery',
    ],
  },
  {
    name: 'EXPRESS Priority',
    badge: 'Priority Dispatch',
    icon: Zap,
    summary:
      'Priority trip allocation for urgent consignments needing faster dispatch turnarounds and dedicated last-mile visibility.',
    features: [
      'Prioritized in Dispatcher unassigned queue',
      'Real-time last-mile tracking during OUT_FOR_DELIVERY',
      'Automatic in-app notifications for field exceptions',
      'Dedicated digital invoice & e-POD receipt',
      'Admin-audited override path for emergencies',
    ],
  },
];

const fleetClasses = [
  { type: 'VAN', example: 'Toyota HiAce Cargo', licence: 'LIGHT', ideal: 'City parcels & light retail loads' },
  { type: 'PICKUP', example: 'Utility Cargo Pickup', licence: 'LIGHT / MEDIUM', ideal: 'Flexible urban & warehouse shuttles' },
  { type: 'TRUCK_SMALL', example: 'Isuzu NPR 71 (1,000 kg)', licence: 'MEDIUM', ideal: 'Garment cartons & inter-city freight' },
  { type: 'TRUCK_MEDIUM', example: 'Tata LPT 1109 (2,500 kg)', licence: 'HEAVY', ideal: 'Bulk industrial pallets & hub transfers' },
];

export default function ServicesPage() {
  return (
    <div className="min-h-screen bg-canvas text-ink">
      <PublicHeader />
      <main>
        <section className="bg-orbit-navy py-16 text-white">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-live">
              Configured Freight Services
            </p>
            <h1 className="mt-2 font-display text-4xl font-bold">
              Built for safe, predictable deliveries
            </h1>
            <p className="mt-3 max-w-2xl text-base text-slate-300">
              Every service listed here is backed directly by active pricing rates and dispatch
              workflows inside Fleet Orbit.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="grid gap-6 md:grid-cols-2">
            {tiers.map((tier) => {
              const Icon = tier.icon;
              return (
                <div
                  key={tier.name}
                  className="flex flex-col rounded-xl border border-border-subtle bg-surface p-7 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <div className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-orbit-navy text-white">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="rounded-full bg-orange-50 px-3 py-1 font-mono text-xs font-semibold text-signal-orange">
                      {tier.badge}
                    </span>
                  </div>
                  <h2 className="mt-5 font-display text-2xl font-bold text-orbit-navy">{tier.name}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{tier.summary}</p>
                  <ul className="mt-5 space-y-2.5 text-sm text-ink">
                    {tier.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-status-success" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-7 pt-2">
                    <Link
                      href="/register"
                      className="inline-flex items-center gap-2 rounded-md bg-electric-blue px-5 py-2.5 text-sm font-semibold text-white hover:bg-electric-blue-hover"
                    >
                      Book This Service
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="border-y border-border-subtle bg-surface py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <h2 className="font-display text-2xl font-bold text-orbit-navy">Supported Fleet Classes</h2>
            <p className="mt-2 text-sm text-muted">
              Drivers are matched strictly against vehicle licence class compatibility (BR-08).
            </p>
            <div className="mt-8 overflow-x-auto rounded-xl border border-border-subtle">
              <table className="w-full text-left text-sm">
                <thead className="bg-canvas text-xs uppercase tracking-wider text-muted">
                  <tr>
                    <th className="px-5 py-3">Class</th>
                    <th className="px-5 py-3">Reference Vehicle</th>
                    <th className="px-5 py-3">Required Licence</th>
                    <th className="px-5 py-3">Best Suited For</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {fleetClasses.map((vc) => (
                    <tr key={vc.type}>
                      <td className="px-5 py-3.5 font-mono text-xs font-bold text-orbit-navy">{vc.type}</td>
                      <td className="px-5 py-3.5">{vc.example}</td>
                      <td className="px-5 py-3.5 font-mono text-xs text-signal-orange">{vc.licence}</td>
                      <td className="px-5 py-3.5 text-muted">{vc.ideal}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section className="mx-auto grid max-w-6xl gap-6 px-4 py-16 sm:grid-cols-3 sm:px-6">
          {[
            { icon: ShieldCheck, title: 'Maintenance Lock', body: 'Vehicles marked IN_MAINTENANCE are instantly blocked from new dispatch.' },
            { icon: MapPin, title: 'Honest GPS Labels', body: 'Real browser GPS is strictly distinguished from SIMULATED demo coordinates.' },
            { icon: ClipboardCheck, title: 'Immutable History', body: 'Status transitions append immutable event rows — never overwritten.' },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.title} className="rounded-lg border border-border-subtle bg-surface p-6">
                <Icon className="h-6 w-6 text-signal-orange" />
                <h3 className="mt-3 font-display text-base font-bold text-orbit-navy">{card.title}</h3>
                <p className="mt-1.5 text-sm text-muted">{card.body}</p>
              </div>
            );
          })}
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
