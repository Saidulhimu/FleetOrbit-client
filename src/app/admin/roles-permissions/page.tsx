import { Card } from '@/components/ui/primitives';
import { PageHeader } from '@/components/ui/telemetry';

const matrix = [
  { role: 'ADMIN', scope: 'System-wide oversight, staff provisioning, pricing rates, payments/refunds, POD override with audit.' },
  { role: 'DISPATCHER', scope: 'Unassigned queue, trip builder, atomic resource assignment, live map, exception triage.' },
  { role: 'FLEET_MANAGER', scope: 'Vehicle specs & maintenance lock/release, driver profiles & licences, utilization reports.' },
  { role: 'DRIVER', scope: 'Own assigned trips only, accept/decline, GPS sharing, OTP+evidence POD, issue reporting.' },
  { role: 'CUSTOMER', scope: 'Own shipments only, booking wizard, pre-assignment edits/cancel, last-mile tracking, invoices.' },
];

export default function AdminRolesPermissionsPage() {
  return (
    <div className="space-y-5">
      <PageHeader title="Roles & Permissions Matrix" description="Backend API guards enforce role AND ownership independently on every protected route." />
      <div className="grid gap-4 md:grid-cols-2">
        {matrix.map((row) => (
          <Card key={row.role}>
            <h2 className="font-mono text-sm font-bold text-signal-orange">{row.role}</h2>
            <p className="mt-2 text-sm text-muted">{row.scope}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
