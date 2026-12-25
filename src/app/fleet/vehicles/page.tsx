import { VehiclesListView } from '@/components/features/vehicles-view';
export default function FleetVehiclesPage() {
  return <VehiclesListView canManage newHref="/fleet/vehicles/new" detailBasePath="/fleet/vehicles" />;
}
