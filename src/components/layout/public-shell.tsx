import Link from 'next/link';

export function PublicHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-orbit-navy text-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border-2 border-orbit-accent font-mono text-xs font-bold">
            FO
          </span>
          <span className="font-display text-lg font-semibold tracking-tight">Fleet Orbit</span>
        </Link>
        <nav className="hidden items-center gap-6 text-sm text-slate-200 md:flex">
          <Link href="/services" className="hover:text-white">Services</Link>
          <Link href="/pricing" className="hover:text-white">Pricing</Link>
          <Link href="/track" className="hover:text-white">Track</Link>
          <Link href="/about" className="hover:text-white">About</Link>
          <Link href="/contact" className="hover:text-white">Contact</Link>
        </nav>
        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="text-sm font-medium text-slate-200 hover:text-white"
          >
            Sign In
          </Link>
          <Link
            href="/register"
            className="rounded-md bg-signal-orange px-4 py-2 text-sm font-medium text-white hover:bg-signal-orange-hover"
          >
            Book Now
          </Link>
        </div>
      </div>
    </header>
  );
}

export function PublicFooter() {
  return (
    <footer className="border-t border-border-subtle bg-surface">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-8 text-xs text-muted">
        <div>
          <p className="font-display text-sm font-semibold text-orbit-navy">Fleet Orbit</p>
          <p className="mt-0.5">Every load, in its right orbit. Single-company fleet operations (BDT).</p>
        </div>
        <div className="flex flex-wrap items-center gap-5">
          <Link href="/about" className="hover:text-ink">About</Link>
          <Link href="/services" className="hover:text-ink">Services</Link>
          <Link href="/pricing" className="hover:text-ink">Pricing</Link>
          <Link href="/track" className="hover:text-ink">Track Shipment</Link>
          <Link href="/privacy" className="hover:text-ink">Privacy</Link>
          <Link href="/terms" className="hover:text-ink">Terms</Link>
        </div>
      </div>
    </footer>
  );
}
