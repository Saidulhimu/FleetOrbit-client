import { ShipmentsTableView } from '@/components/features/shipments-view';
export default function AdminShipmentsPage() {
  return <ShipmentsTableView title="All Shipments" description="System-wide shipment queue and status monitoring." detailBasePath="/admin/shipments" />;
}
