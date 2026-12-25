import Link from 'next/link';
import { ShipmentsTableView } from '@/components/features/shipments-view';

export default function CustomerShipmentsPage() {
  return (
    <ShipmentsTableView
      title="My Shipments"
      description="Only shipments belonging to your account are displayed."
      detailBasePath="/customer/shipments"
      action={
        <Link href="/customer/book-shipment" className="rounded-md bg-signal-orange px-4 py-2 text-sm font-medium text-white">
          New Booking
        </Link>
      }
    />
  );
}
