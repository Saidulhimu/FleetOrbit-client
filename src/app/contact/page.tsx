'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Headphones,
  Mail,
  MapPin,
  Phone,
  Send,
} from 'lucide-react';
import { PublicFooter, PublicHeader } from '@/components/layout/public-shell';
import { Button, Field, Input } from '@/components/ui/primitives';
import { apiRequest } from '@/lib/api-client';

export default function ContactPage() {
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [topic, setTopic] = useState('Freight Quote');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await apiRequest('/contact', {
        method: 'POST',
        body: {
          name,
          company: company.trim() || undefined,
          email,
          phone: phone.trim() || undefined,
          topic,
          message,
        },
      });
      setSubmitted(true);
      setMessage('');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not send your inquiry right now. Please try again shortly.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <PublicHeader />
      <main>
        {/* Hero */}
        <section className="relative overflow-hidden bg-orbit-navy py-20 text-white">
          <Image
            src="/images/fleet-command.webp"
            alt="Fleet Orbit operations support desk"
            fill
            priority
            sizes="100vw"
            className="object-cover opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B1B33] via-[#0B1B33]/92 to-[#0B1B33]/70" />
          <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-semibold uppercase tracking-widest text-emerald-live">
              Contact Fleet Orbit
            </p>
            <h1 className="mt-3 max-w-2xl font-display text-4xl font-bold sm:text-5xl">
              Speak with our logistics desk.
            </h1>
            <p className="mt-4 max-w-2xl text-base text-slate-300">
              Questions about scheduled routes, bulk corporate pricing, or active shipments? Our
              team in Dhaka is here to help.
            </p>
          </div>
        </section>

        {/* Main 2-column Contact Section */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid gap-10 lg:grid-cols-12">
            {/* Left Info Column */}
            <div className="space-y-5 lg:col-span-5">
              <div>
                <h2 className="font-display text-2xl font-bold text-orbit-navy">
                  Reach Us Directly
                </h2>
                <p className="mt-1.5 text-sm text-muted">
                  Connect with our operations hub during business hours or send us an inquiry any
                  time.
                </p>
              </div>

              <div className="space-y-3.5">
                {[
                  {
                    icon: MapPin,
                    title: 'Central Operations Hub',
                    detail: 'Tejgaon Industrial Area, Dhaka 1208, Bangladesh',
                  },
                  {
                    icon: Phone,
                    title: 'Operations Hotline',
                    detail: '+880 1700-000001',
                  },
                  {
                    icon: Mail,
                    title: 'Email Support',
                    detail: 'support@fleetorbit.com.bd · sales@fleetorbit.com.bd',
                  },
                  {
                    icon: Clock,
                    title: 'Operating Hours',
                    detail: 'Saturday – Thursday · 08:00 AM – 09:00 PM (BST)',
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.title}
                      className="flex items-start gap-4 rounded-2xl border border-border-subtle bg-surface p-5 shadow-sm"
                    >
                      <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-electric-blue">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="font-display text-sm font-bold text-orbit-navy">
                          {item.title}
                        </h3>
                        <p className="mt-0.5 text-sm text-muted">{item.detail}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="rounded-2xl bg-orbit-navy p-6 text-white">
                <div className="flex items-center gap-2.5 text-emerald-live">
                  <Headphones className="h-5 w-5" />
                  <span className="text-xs font-semibold uppercase tracking-wider">
                    Existing Customers
                  </span>
                </div>
                <h3 className="mt-3 font-display text-lg font-bold">
                  Need help with a specific shipment?
                </h3>
                <p className="mt-1.5 text-sm text-slate-300">
                  Submit a support ticket directly inside your account for priority attention tied
                  to your delivery record.
                </p>
                <Link
                  href="/customer/support"
                  className="mt-4 inline-flex items-center gap-2 rounded-lg bg-electric-blue px-4 py-2.5 text-sm font-semibold text-white hover:bg-electric-blue-hover"
                >
                  Open Support Ticket
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* Right Inquiry Form */}
            <div className="lg:col-span-7">
              <div className="rounded-2xl border border-border-subtle bg-surface p-6 shadow-sm sm:p-10">
                {submitted ? (
                  <div className="py-12 text-center">
                    <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-text">
                      <CheckCircle2 className="h-8 w-8" />
                    </div>
                    <h2 className="mt-5 font-display text-2xl font-bold text-orbit-navy">
                      Thank you, {name || 'there'}!
                    </h2>
                    <p className="mx-auto mt-2 max-w-md text-sm text-muted">
                      Your inquiry regarding <strong>{topic}</strong> has been prepared for our
                      operations desk. For immediate shipment booking or tracked support, please
                      sign in to your Fleet Orbit account.
                    </p>
                    <div className="mt-7 flex flex-wrap justify-center gap-3">
                      <Button onClick={() => setSubmitted(false)} variant="secondary">
                        Send Another Message
                      </Button>
                      <Link
                        href="/register"
                        className="inline-flex items-center gap-2 rounded-lg bg-electric-blue px-5 py-2.5 text-sm font-semibold text-white hover:bg-electric-blue-hover"
                      >
                        Create Account
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={(e) => void handleSubmit(e)} className="space-y-5">
                    <div>
                      <h2 className="font-display text-2xl font-bold text-orbit-navy">
                        Send an Inquiry
                      </h2>
                      <p className="mt-1 text-sm text-muted">
                        Tell us about your shipment volume, route, or partnership needs.
                      </p>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field label="Full name" htmlFor="c-name">
                        <Input
                          id="c-name"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Your name"
                        />
                      </Field>
                      <Field label="Company (optional)" htmlFor="c-company">
                        <Input
                          id="c-company"
                          value={company}
                          onChange={(e) => setCompany(e.target.value)}
                          placeholder="Business name"
                        />
                      </Field>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field label="Email address" htmlFor="c-email">
                        <Input
                          id="c-email"
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@company.com"
                        />
                      </Field>
                      <Field label="Phone number" htmlFor="c-phone">
                        <Input
                          id="c-phone"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+880 1XXX-XXXXXX"
                        />
                      </Field>
                    </div>

                    <Field label="Inquiry topic" htmlFor="c-topic">
                      <select
                        id="c-topic"
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                        className="h-10 w-full rounded-md border border-border-subtle bg-surface px-3 text-sm text-ink focus:border-electric-blue focus:outline-none focus:ring-2 focus:ring-electric-blue/20"
                      >
                        <option>Freight Quote</option>
                        <option>Corporate / Contract Shipping</option>
                        <option>Express Priority Delivery</option>
                        <option>Warehousing &amp; Hub Staging</option>
                        <option>General Support</option>
                      </select>
                    </Field>

                    <Field label="Message" htmlFor="c-message">
                      <textarea
                        id="c-message"
                        rows={4}
                        required
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Share pickup/destination cities, typical cargo weight, or any questions..."
                        className="w-full rounded-md border border-border-subtle bg-surface px-3 py-2.5 text-sm text-ink placeholder:text-slate-400 focus:border-electric-blue focus:outline-none focus:ring-2 focus:ring-electric-blue/20"
                      />
                    </Field>

                    {error && (
                      <p
                        role="alert"
                        className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-status-danger"
                      >
                        {error}
                      </p>
                    )}

                    <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={submitting}>
                      <Send className="h-4 w-4" />
                      {submitting ? 'Sending Inquiry...' : 'Submit Inquiry'}
                    </Button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
