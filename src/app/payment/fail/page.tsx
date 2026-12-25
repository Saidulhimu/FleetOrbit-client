import Link from 'next/link';
import { XCircle } from 'lucide-react';
import { Card } from '@/components/ui/primitives';

export default function PaymentFailPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-4">
      <Card className="max-w-md text-center p-8">
        <XCircle className="mx-auto h-10 w-10 text-status-danger" />
        <h1 className="mt-3 font-display text-2xl font-bold text-orbit-navy">Payment Failed</h1>
        <p className="mt-2 text-sm text-muted">
          Your online payment could not be completed. You can retry from your shipment details.
        </p>
        <Link href="/customer/shipments" className="mt-6 inline-block rounded-md bg-orbit-navy px-5 py-2 text-sm font-medium text-white">
          Back to Shipments
        </Link>
      </Card>
    </div>
  );
}
