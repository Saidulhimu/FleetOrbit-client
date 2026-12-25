import Link from 'next/link';
import { Clock } from 'lucide-react';
import { Card } from '@/components/ui/primitives';

export default function PaymentSuccessPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-4">
      <Card className="max-w-md text-center p-8">
        <Clock className="mx-auto h-10 w-10 text-status-warning" />
        <h1 className="mt-3 font-display text-2xl font-bold text-orbit-navy">Payment Return Received</h1>
        <p className="mt-2 text-sm text-muted">
          For security, this browser redirect is display-only and does not mark your booking paid.
          Confirmation completes only after server-to-server SSLCommerz IPN verification.
        </p>
        <Link href="/customer/payments" className="mt-6 inline-block rounded-md bg-signal-orange px-5 py-2 text-sm font-medium text-white">
          Check Payment Status
        </Link>
      </Card>
    </div>
  );
}
