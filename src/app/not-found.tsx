import Link from 'next/link';

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-6 text-center">
      <p className="font-mono text-sm font-bold text-signal-orange">404</p>
      <h1 className="mt-2 font-display text-3xl font-bold text-orbit-navy">Page not found</h1>
      <p className="mt-2 max-w-md text-sm text-muted">
        The route you requested does not exist in Fleet Orbit.
      </p>
      <Link
        href="/"
        className="mt-6 rounded-md bg-orbit-navy px-5 py-2.5 text-sm font-medium text-white hover:bg-slate-800"
      >
        Back to Home
      </Link>
    </div>
  );
}
