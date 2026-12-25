import { VehiclesListView } from '@/components/features/vehicles-view';
export default function AdminVehiclesPage() {
  return <VehiclesListView canManage detailBasePath="/fleet/vehicles" />;
}
