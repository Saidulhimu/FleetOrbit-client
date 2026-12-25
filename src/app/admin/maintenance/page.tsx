import { MaintenanceListView } from '@/components/features/maintenance-view';
export default function AdminMaintenancePage() {
  return <MaintenanceListView canManage detailBasePath="/fleet/maintenance" />;
}
