'use client';
import { useParams } from 'next/navigation';
import { ShipmentDetailView } from '@/components/features/shipment-detail-view';
export default function DispatchShipmentDetailPage() {
  const { id } = useParams<{ id: string }>();
  return <ShipmentDetailView shipmentId={id} backHref="/dispatch/shipments" />;
}
