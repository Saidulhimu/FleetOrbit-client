import { ShipmentsTableView } from '@/components/features/shipments-view';
export default function DispatchShipmentsPage() {
  return <ShipmentsTableView title="Dispatch Shipments Queue" description="Review confirmed and in-flight consignments." detailBasePath="/dispatch/shipments" />;
}
