import Link from 'next/link';
import { ArrowRight, CheckCircle2, Database, Layers, ShieldCheck, Users } from 'lucide-react';
import { PublicFooter, PublicHeader } from '@/components/layout/public-shell';
import { Card } from '@/components/ui/primitives';

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-canvas text-ink">
      <PublicHeader />
      <main>
        <section className="bg-orbit-navy py-16 text-white">
          <div className="mx-auto max-w-5xl px-4 sm:px-6">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-orbit-accent">
              About Fleet Orbit
            </p>
            <h1 className="mt-2 font-display text-4xl font-bold">
              Built to eliminate real-world logistics failures.
            </h1>
            <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-300">
              Fleet Orbit is a single-company vehicle and delivery management platform replacing
              fragile spreadsheets, phone calls, and untracked handovers with database-enforced
              operational discipline.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-5xl space-y-12 px-4 py-16 sm:px-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Card className="p-6">
              <ShieldCheck className="h-7 w-7 text-signal-orange" />
              <h2 className="mt-4 font-display text-xl font-bold text-orbit-navy">Server-Authoritative Safety</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Every capacity calculation (grams &amp; millilitres), BDT pricing quote (integer
                paisa), payment verification, and status transition executes strictly on the
                backend API — never trusted from the browser.
              </p>
            </Card>
            <Card className="p-6">
              <Users className="h-7 w-7 text-teal-700" />
              <h2 className="mt-4 font-display text-xl font-bold text-orbit-navy">Single-Company Governance</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Five distinct internal and customer roles operate in clear boundaries: Admin,
                Dispatcher, Fleet Manager, Driver, and Customer. Every privileged override logs
                actor, reason, and timestamp.
              </p>
            </Card>
            <Card className="p-6">
              <Database className="h-7 w-7 text-orbit-navy" />
              <h2 className="mt-4 font-display text-xl font-bold text-orbit-navy">Concurrency &amp; Integrity</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                PostgreSQL row locking (<code>FOR UPDATE</code>) combined with partial unique
                indexes ensures no race condition can ever double-book a vehicle, driver, or
                active shipment.
              </p>
            </Card>
            <Card className="p-6">
              <Layers className="h-7 w-7 text-amber-700" />
              <h2 className="mt-4 font-display text-xl font-bold text-orbit-navy">Honest Engineering</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Simulated demo GPS points are explicitly labelled <code>SIMULATED</code>, dashboard
                metrics come directly from PostgreSQL aggregations, and browser payment redirects
                never masquerade as verified payments.
              </p>
            </Card>
          </div>

          <Card className="bg-surface p-8">
            <h2 className="font-display text-2xl font-bold text-orbit-navy">Technology Foundation</h2>
            <ul className="mt-4 grid gap-2.5 text-sm text-muted sm:grid-cols-2">
              {[
                'Next.js 15 App Router + React 19 + TypeScript',
                'Node.js + Express + Prisma ORM + Neon PostgreSQL',
                'Tailwind CSS v4 (Orbit Navy / Signal Orange tokens)',
                'TanStack Query + Recharts + Client-Only Leaflet Maps',
                'Socket.IO with single-use authentication tickets',
                'SSLCommerz sandbox adapter + Gemini OrbitAI proposals',
              ].map((tech) => (
                <li key={tech} className="flex items-center gap-2 text-ink">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-status-success" />
                  <span>{tech}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-md bg-signal-orange px-5 py-2.5 text-sm font-semibold text-white hover:bg-signal-orange-hover"
              >
                Get Started as a Customer
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Card>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
