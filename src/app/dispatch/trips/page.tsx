import { TripsListView } from '@/components/features/trips-view';
export default function DispatchTripsPage() {
  return <TripsListView title="Trips" description="Active, accepted, draft, and completed trips." detailBasePath="/dispatch/trips" />;
}
