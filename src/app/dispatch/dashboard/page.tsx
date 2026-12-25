import Link from 'next/link';
import { OverviewDashboard } from '@/components/features/overview-dashboard';

export default function DispatchDashboardPage() {
  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Link href="/dispatch/dispatch-board" className="rounded-md bg-electric-blue px-4 py-2 text-sm font-medium text-white hover:bg-electric-blue-hover">
          Open 3-Column Dispatch Board
        </Link>
      </div>
      <OverviewDashboard title="Dispatch Command Overview" description="Unassigned shipments, active trips, and open operational exceptions." />
    </div>
  );
}
