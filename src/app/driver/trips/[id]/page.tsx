'use client';
import { useParams } from 'next/navigation';
import { TripDetailView } from '@/components/features/trip-detail-view';
export default function DriverTripDetailPage() {
  const { id } = useParams<{ id: string }>();
  return <TripDetailView tripId={id} backHref="/driver/trips" />;
}
