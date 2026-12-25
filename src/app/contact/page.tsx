import Link from 'next/link';
import { Clock, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { PublicFooter, PublicHeader } from '@/components/layout/public-shell';
import { Card } from '@/components/ui/primitives';

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-canvas text-ink">
      <PublicHeader />
      <main>
        <section className="bg-orbit-navy py-16 text-white">
          <div className="mx-auto max-w-5xl px-4 sm:px-6">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-orbit-accent">
              Operations &amp; Support Desk
            </p>
            <h1 className="mt-2 font-display text-4xl font-bold">Contact Fleet Orbit</h1>
            <p className="mt-3 max-w-2xl text-base text-slate-300">
              Reach our dispatch desk for operational coordination or sign in to submit a tracked
              shipment support ticket.
            </p>
          </div>
        </section>

        <section className="mx-auto grid max-w-5xl gap-6 px-4 py-16 lg:grid-cols-2 sm:px-6">
          <div className="space-y-4">
            <Card className="flex items-start gap-4 p-5">
              <MapPin className="mt-0.5 h-5 w-5 text-signal-orange" />
              <div>
                <h2 className="font-display text-base font-bold text-orbit-navy">Central Operations Hub</h2>
                <p className="mt-1 text-sm text-muted">Tejgaon Industrial Area, Dhaka, Bangladesh</p>
              </div>
            </Card>
            <Card className="flex items-start gap-4 p-5">
              <Mail className="mt-0.5 h-5 w-5 text-signal-orange" />
              <div>
                <h2 className="font-display text-base font-bold text-orbit-navy">Email Desks</h2>
                <p className="mt-1 font-mono text-xs text-muted">Dispatch: dispatch@fleetorbit.local</p>
                <p className="font-mono text-xs text-muted">Support: support@fleetorbit.local</p>
              </div>
            </Card>
            <Card className="flex items-start gap-4 p-5">
              <Phone className="mt-0.5 h-5 w-5 text-signal-orange" />
              <div>
                <h2 className="font-display text-base font-bold text-orbit-navy">Hotline</h2>
                <p className="mt-1 font-mono text-xs text-muted">+880 1700-000001 (Demo Operations Line)</p>
              </div>
            </Card>
            <Card className="flex items-start gap-4 p-5">
              <Clock className="mt-0.5 h-5 w-5 text-signal-orange" />
              <div>
                <h2 className="font-display text-base font-bold text-orbit-navy">Operating Hours</h2>
                <p className="mt-1 text-sm text-muted">Saturday – Thursday · 08:00 AM – 09:00 PM (BST)</p>
              </div>
            </Card>
          </div>

          <Card className="flex flex-col justify-between p-8">
            <div>
              <ShieldCheck className="h-8 w-8 text-teal-700" />
              <h2 className="mt-4 font-display text-2xl font-bold text-orbit-navy">
                Already have a shipment?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                For faster, ownership-verified help linked directly to your tracking code, open a
                support ticket from your Customer Portal. Dispatchers and Admins respond directly
                inside the platform.
              </p>
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/customer/support"
                className="rounded-md bg-signal-orange px-5 py-2.5 text-sm font-semibold text-white hover:bg-signal-orange-hover"
              >
                Open Support Ticket
              </Link>
              <Link
                href="/track"
                className="rounded-md border border-border-subtle bg-canvas px-5 py-2.5 text-sm font-semibold text-orbit-navy hover:bg-slate-200"
              >
                Track a Code
              </Link>
            </div>
          </Card>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
