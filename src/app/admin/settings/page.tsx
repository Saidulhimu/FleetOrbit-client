import { Card } from '@/components/ui/primitives';
import { PageHeader } from '@/components/ui/telemetry';

export default function AdminSettingsPage() {
  return (
    <div className="space-y-5">
      <PageHeader title="System Configuration" description="Active runtime policies locked by environment and decision log." />
      <Card className="grid gap-4 text-sm sm:grid-cols-2">
        <div><p className="text-xs text-muted">Currency</p><p className="font-mono font-semibold">BDT (integer paisa)</p></div>
        <div><p className="text-xs text-muted">Capacity Precision</p><p className="font-mono font-semibold">grams / millilitres</p></div>
        <div><p className="text-xs text-muted">Payment Gateway</p><p className="font-mono font-semibold">SSLCommerz Sandbox Adapter</p></div>
        <div><p className="text-xs text-muted">AI Assistant</p><p className="font-mono font-semibold">OrbitAI (Proposal + Confirm)</p></div>
      </Card>
    </div>
  );
}
