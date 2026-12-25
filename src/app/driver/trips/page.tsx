import { TripsListView } from '@/components/features/trips-view';
export default function DriverTripsPage() {
  return <TripsListView title="My Trips" description="Your assigned and past trips." detailBasePath="/driver/trips" />;
}
