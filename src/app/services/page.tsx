import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  ShieldCheck,
  Truck,
  Warehouse,
  Waypoints,
  Zap,
} from 'lucide-react';
import { PublicFooter, PublicHeader } from '@/components/layout/public-shell';

const DETAILED_SERVICES = [
  {
    id: 'standard',
    badge: 'Most Popular',
    badgeColor: 'bg-blue-50 text-electric-blue border-blue-200',
    title: 'Standard Commercial Freight',
    subtitle: 'Dependable, cost-effective cargo transport across every major division.',
    description:
      'Designed for manufacturers, wholesalers, and retail distributors moving scheduled consignments across Bangladesh. Every shipment receives upfront locked pricing, balanced vehicle loading, and verified handover at delivery.',
    image: '/images/service-standard.webp',
    alt: 'Fleet Orbit standard freight trucks traveling across a modern bridge',
    icon: Truck,
    features: [
      'Upfront, locked pricing in BDT with zero hidden fees',
      'Balanced weight and volume protection on every vehicle',
      'Flexible payment via online checkout or Cash on Delivery',
      'Milestone tracking from pickup to recipient doorstep',
      'One-time passcode plus photo or signature proof of delivery',
    ],
    ctaLabel: 'Book Standard Freight',
    ctaHref: '/register',
  },
  {
    id: 'express',
    badge: 'Priority Dispatch',
    badgeColor: 'bg-orange-50 text-signal-orange border-orange-200',
    title: 'Express Priority Delivery',
    subtitle: 'Fast-lane transport when time-sensitive shipments cannot wait.',
    description:
      'Ideal for urgent spare parts, medical supplies, retail restocks, and high-priority business parcels. Express consignments receive first-in-queue vehicle dispatch, closer monitoring by our operations desk, and expedited last-mile routing.',
    image: '/images/service-express.webp',
    alt: 'Fleet Orbit express delivery van moving along an elevated highway at twilight',
    icon: Zap,
    features: [
      'Priority dispatch allocation and faster departure windows',
      'Dedicated last-mile visibility during active delivery',
      'Proactive operations support for any schedule exceptions',
      'Instant digital receipts and itemized business invoices',
      'Same-day metro delivery and next-day inter-city lanes',
    ],
    ctaLabel: 'Book Express Delivery',
    ctaHref: '/register',
  },
  {
    id: 'linehaul',
    badge: 'Bulk & Contract',
    badgeColor: 'bg-emerald-50 text-emerald-text border-emerald-200',
    title: 'Inter-City Linehaul & Heavy Cargo',
    subtitle: 'Scheduled high-capacity trucking linking ports, factories, and regional hubs.',
    description:
      'Move palletized goods, garment cartons, raw materials, and industrial equipment reliably between Chattogram Port, Gazipur industrial zones, Dhaka hubs, and regional depots with experienced, properly licensed drivers.',
    image: '/images/service-linehaul.webp',
    alt: 'Heavy cargo trucks staged at a modern inter-city logistics terminal at twilight',
    icon: Waypoints,
    features: [
      'Fixed daily departures across major industrial corridors',
      'Certified drivers matched strictly to heavy vehicle classes',
      'Preventive safety inspections before every long-haul trip',
      'Multi-drop stop planning with clear delivery sequencing',
      'Consolidated billing options for recurring corporate shippers',
    ],
    ctaLabel: 'Request Corporate Quote',
    ctaHref: '/contact',
  },
  {
    id: 'warehousing',
    badge: 'Hub Network',
    badgeColor: 'bg-slate-100 text-orbit-navy border-border-subtle',
    title: 'Warehousing & Cross-Docking',
    subtitle: 'Organized staging, sorting, and seamless transfer between routes.',
    description:
      'Reduce holding bottlenecks with clean, access-controlled regional hubs built for rapid loading, parcel sorting, and outbound consolidation so your inventory keeps moving smoothly into last-mile delivery.',
    image: '/images/service-warehouse.webp',
    alt: 'Clean modern logistics warehouse aisle with specialists scanning pallets',
    icon: Warehouse,
    features: [
      'Structured pallet racking and barcode-verified intake',
      'Fast cross-dock transfers for minimal transit layovers',
      'Clean, dry storage suitable for retail and commercial stock',
      'Regional consolidation to cut per-unit freight costs',
      'Coordinated pickup windows for scheduled supplier drops',
    ],
    ctaLabel: 'Talk to Our Team',
    ctaHref: '/contact',
  },
];

const FLEET_CLASSES = [
  {
    name: 'Cargo Van',
    model: 'City & Retail Fleet',
    capacity: 'Up to 650 kg',
    volume: '3.2 m³',
    bestFor: 'Metro parcels, e-commerce drops, and urgent medical cartons.',
  },
  {
    name: 'Utility Pickup',
    model: 'Agile Urban Shuttle',
    capacity: 'Up to 1,000 kg',
    volume: '4.8 m³',
    bestFor: 'Hardware, appliances, and flexible point-to-point pickups.',
  },
  {
    name: 'Light Commercial Truck',
    model: 'Inter-City Carrier',
    capacity: 'Up to 2,500 kg',
    volume: '12.0 m³',
    bestFor: 'Garment cartons, packaged FMCG, and regional store refills.',
  },
  {
    name: 'Heavy Cargo Truck',
    model: 'Linehaul Flagship',
    capacity: 'Up to 7,000 kg',
    volume: '28.0 m³',
    bestFor: 'Factory pallets, bulk industrial goods, and port-to-hub runs.',
  },
];

export default function ServicesPage() {
  return (
    <div className="min-h-screen bg-canvas text-ink">
      <PublicHeader />
      <main>
        {/* Hero */}
        <section className="relative overflow-hidden bg-orbit-navy py-20 text-white lg:py-24">
          <Image
            src="/images/service-linehaul.webp"
            alt="Fleet Orbit cargo terminal"
            fill
            priority
            sizes="100vw"
            className="object-cover opacity-25"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B1B33] via-[#0B1B33]/90 to-[#0B1B33]/65" />
          <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-semibold uppercase tracking-widest text-emerald-live">
              Our Services &amp; Fleet
            </p>
            <h1 className="mt-3 max-w-2xl font-display text-4xl font-bold leading-tight sm:text-5xl">
              Reliable transport solutions for every load size.
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300">
              From urgent same-day metro vans to scheduled inter-city freight, Fleet Orbit combines
              modern vehicles, safety-first loading, and verified delivery across Bangladesh.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-lg bg-electric-blue px-6 py-3 text-sm font-semibold text-white hover:bg-electric-blue-hover"
              >
                Book a Shipment
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/pricing"
                className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-white/10 px-6 py-3 text-sm font-semibold text-white hover:bg-white/20"
              >
                Estimate Cost
              </Link>
            </div>
          </div>
        </section>

        {/* Detailed Image-based Service Sections */}
        <section className="mx-auto max-w-7xl space-y-20 px-4 py-20 sm:px-6 lg:space-y-24 lg:px-8">
          {DETAILED_SERVICES.map((service, idx) => {
            const Icon = service.icon;
            const reversed = idx % 2 === 1;
            return (
              <div
                key={service.id}
                id={service.id}
                className="grid scroll-mt-24 items-center gap-10 lg:grid-cols-12 lg:gap-14"
              >
                <div className={reversed ? 'lg:order-2 lg:col-span-6' : 'lg:col-span-6'}>
                  <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-border-subtle bg-surface shadow-lg">
                    <Image
                      src={service.image}
                      alt={service.alt}
                      fill
                      loading="lazy"
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className="object-cover transition-transform duration-500 hover:scale-[1.03]"
                    />
                  </div>
                </div>

                <div
                  className={
                    reversed
                      ? 'space-y-5 lg:order-1 lg:col-span-6'
                      : 'space-y-5 lg:col-span-6'
                  }
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${service.badgeColor}`}
                    >
                      {service.badge}
                    </span>
                    <div className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-orbit-navy/5 text-orbit-navy">
                      <Icon className="h-4 w-4" />
                    </div>
                  </div>

                  <div>
                    <h2 className="font-display text-3xl font-bold tracking-tight text-orbit-navy">
                      {service.title}
                    </h2>
                    <p className="mt-1.5 text-sm font-medium text-electric-blue">
                      {service.subtitle}
                    </p>
                  </div>

                  <p className="text-sm leading-relaxed text-muted sm:text-base">
                    {service.description}
                  </p>

                  <ul className="space-y-2.5 pt-1 text-sm text-ink">
                    {service.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-text" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="pt-3">
                    <Link
                      href={service.ctaHref}
                      className="inline-flex items-center gap-2 rounded-lg bg-orbit-navy px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-electric-blue"
                    >
                      {service.ctaLabel}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </section>

        {/* Fleet Lineup */}
        <section id="fleet" className="scroll-mt-20 border-y border-border-subtle bg-surface py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-widest text-electric-blue">
                Our Fleet Lineup
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-orbit-navy">
                The right vehicle matched to every load
              </h2>
              <p className="mt-2 text-sm text-muted sm:text-base">
                Every vehicle undergoes routine safety inspections and is operated by properly
                certified drivers.
              </p>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {FLEET_CLASSES.map((vc) => (
                <article
                  key={vc.name}
                  className="flex flex-col justify-between rounded-2xl border border-border-subtle bg-canvas/60 p-6 transition-all hover:border-electric-blue/30 hover:bg-surface hover:shadow-md"
                >
                  <div>
                    <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-orbit-navy text-white">
                      <Truck className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 font-display text-lg font-bold text-orbit-navy">
                      {vc.name}
                    </h3>
                    <p className="text-xs font-medium text-electric-blue">{vc.model}</p>

                    <div className="mt-4 grid grid-cols-2 gap-2 rounded-lg bg-surface p-3 text-xs border border-border-subtle">
                      <div>
                        <p className="text-muted">Payload</p>
                        <p className="font-mono font-bold text-orbit-navy">{vc.capacity}</p>
                      </div>
                      <div>
                        <p className="text-muted">Space</p>
                        <p className="font-mono font-bold text-orbit-navy">{vc.volume}</p>
                      </div>
                    </div>

                    <p className="mt-4 text-xs leading-relaxed text-muted">{vc.bestFor}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Operational Standards Strip */}
        <section className="mx-auto grid max-w-7xl gap-6 px-4 py-16 sm:grid-cols-3 sm:px-6 lg:px-8">
          {[
            {
              icon: ShieldCheck,
              title: 'Safety-First Maintenance',
              body: 'Vehicles scheduled for repair or inspection are automatically held back from dispatch until cleared.',
            },
            {
              icon: Clock,
              title: 'Reliable Transit Windows',
              body: 'Clear pickup and delivery commitments backed by active route monitoring across every corridor.',
            },
            {
              icon: ClipboardCheck,
              title: 'Complete Delivery Records',
              body: 'Every status change, receipt, and delivery confirmation stays documented inside your account.',
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.title}
                className="rounded-2xl border border-border-subtle bg-surface p-7 shadow-sm"
              >
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-text">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-display text-lg font-bold text-orbit-navy">
                  {card.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{card.body}</p>
              </div>
            );
          })}
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
