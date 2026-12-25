import { TripsListView } from '@/components/features/trips-view';
export default function AdminTripsPage() {
  return <TripsListView title="All Trips" description="System-wide trip manifests and capacity gauges." detailBasePath="/admin/trips" />;
}
