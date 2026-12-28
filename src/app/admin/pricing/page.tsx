'use client';

import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Button, Card, Field, Input, Select } from '@/components/ui/primitives';
import { ErrorState, PageSkeleton } from '@/components/ui/states';
import { PageHeader } from '@/components/ui/telemetry';
import { useToast } from '@/components/ui/toast';
import { apiRequest } from '@/lib/api-client';
import { getErrorMessage } from '@/lib/errors';
import { formatBdtFromPaisa } from '@/lib/format';
import { queryKeys } from '@/lib/query-keys';

interface PricingRow {
  id: string;
  name: string;
  serviceType: string;
  baseFeePaisa: string;
  perKmPaisa: string;
  perKgPaisa: string;
  dimDivisorMl: number;
  isActive: boolean;
}

export default function AdminPricingPage() {
  const queryClient = useQueryClient();
  const { pushToast } = useToast();
  const [name, setName] = useState('BDT Standard Rate');
  const [serviceType, setServiceType] = useState('STANDARD');
  const [baseFeePaisa, setBaseFeePaisa] = useState('12000');
  const [perKmPaisa, setPerKmPaisa] = useState('1500');
  const [perKgPaisa, setPerKgPaisa] = useState('2000');

  const query = useQuery({
    queryKey: ['pricing-rates'],
    queryFn: () => apiRequest<PricingRow[]>('/pricing'),
  });

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    try {
      await apiRequest('/pricing', {
        method: 'POST',
        body: { name, serviceType, baseFeePaisa, perKmPaisa, perKgPaisa, dimDivisorMl: 5 },
      });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['pricing-rates'] }),
        queryClient.invalidateQueries({ queryKey: queryKeys.pricing.public }),
      ]);
      pushToast({ variant: 'success', title: 'New pricing rate activated (historical snapshots preserved)' });
    } catch (error) {
      pushToast({ variant: 'error', title: 'Save failed', description: getErrorMessage(error) });
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="BDT Pricing Rates" description="Stored in integer paisa. Changing rates never rewrites historical booking snapshots." />
      <Card>
        <form onSubmit={(e) => void handleSave(e)} className="grid gap-4 sm:grid-cols-3 lg:grid-cols-6">
          <Field label="Name"><Input required value={name} onChange={(e) => setName(e.target.value)} /></Field>
          <Field label="Tier">
            <Select value={serviceType} onChange={(e) => setServiceType(e.target.value)}>
              <option value="STANDARD">STANDARD</option>
              <option value="EXPRESS">EXPRESS</option>
            </Select>
          </Field>
          <Field label="Base (paisa)"><Input required value={baseFeePaisa} onChange={(e) => setBaseFeePaisa(e.target.value)} className="font-mono" /></Field>
          <Field label="Per km (paisa)"><Input required value={perKmPaisa} onChange={(e) => setPerKmPaisa(e.target.value)} className="font-mono" /></Field>
          <Field label="Per kg (paisa)"><Input required value={perKgPaisa} onChange={(e) => setPerKgPaisa(e.target.value)} className="font-mono" /></Field>
          <div className="flex items-end"><Button type="submit" className="w-full">Activate</Button></div>
        </form>
      </Card>
      {query.isLoading && <PageSkeleton />}
      {query.isError && <ErrorState message={query.error.message} onRetry={() => void query.refetch()} />}
      {query.data && (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border-subtle bg-canvas text-xs uppercase text-muted">
              <tr><th className="px-4 py-3">Name</th><th className="px-4 py-3">Tier</th><th className="px-4 py-3">Base</th><th className="px-4 py-3">/km</th><th className="px-4 py-3">/kg</th><th className="px-4 py-3">Active</th></tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {query.data.data.map((r) => (
                <tr key={r.id}>
                  <td className="px-4 py-3 font-medium">{r.name}</td>
                  <td className="px-4 py-3 font-mono text-xs">{r.serviceType}</td>
                  <td className="px-4 py-3 font-mono text-xs">{formatBdtFromPaisa(r.baseFeePaisa)}</td>
                  <td className="px-4 py-3 font-mono text-xs">{formatBdtFromPaisa(r.perKmPaisa)}</td>
                  <td className="px-4 py-3 font-mono text-xs">{formatBdtFromPaisa(r.perKgPaisa)}</td>
                  <td className="px-4 py-3 text-xs">{r.isActive ? 'Active' : 'Archived'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
