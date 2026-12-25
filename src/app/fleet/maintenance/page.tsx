import { MaintenanceListView } from '@/components/features/maintenance-view';
export default function FleetMaintenancePage() {
  return <MaintenanceListView canManage detailBasePath="/fleet/maintenance" />;
}
