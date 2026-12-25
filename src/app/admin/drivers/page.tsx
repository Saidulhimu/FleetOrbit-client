import { DriversListView } from '@/components/features/drivers-view';
export default function AdminDriversPage() {
  return <DriversListView canManage detailBasePath="/fleet/drivers" />;
}
