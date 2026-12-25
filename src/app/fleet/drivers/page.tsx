import { DriversListView } from '@/components/features/drivers-view';
export default function FleetDriversPage() {
  return <DriversListView canManage newHref="/fleet/drivers/new" detailBasePath="/fleet/drivers" />;
}
