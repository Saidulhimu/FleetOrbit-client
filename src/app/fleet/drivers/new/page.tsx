'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button, Card, Field, Input, Select } from '@/components/ui/primitives';
import { PageHeader } from '@/components/ui/telemetry';
import { useToast } from '@/components/ui/toast';
import { apiRequest } from '@/lib/api-client';

export default function NewDriverPage() {
  const router = useRouter();
  const { pushToast } = useToast();
  const [userId, setUserId] = useState('');
  const [licenceNo, setLicenceNo] = useState('');
  const [licenceClass, setLicenceClass] = useState('MEDIUM');
  const [licenceExpiry, setLicenceExpiry] = useState('2028-12-31');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      await apiRequest('/drivers', {
        method: 'POST',
        body: {
          userId,
          licenceNo,
          licenceClass,
          licenceExpiry: new Date(`${licenceExpiry}T00:00:00.000Z`).toISOString(),
        },
      });
      pushToast({ variant: 'success', title: 'Driver profile created' });
      router.push('/fleet/drivers');
    } catch (error) {
      pushToast({ variant: 'error', title: 'Failed', description: error instanceof Error ? error.message : 'Error' });
    }
  }

  return (
    <div className="space-y-5">
      <PageHeader title="Create Driver Profile" description="Link an existing invited DRIVER user account to licence credentials." actions={<Link href="/fleet/drivers" className="rounded-md border border-border-subtle bg-surface px-3 py-2 text-xs">Cancel</Link>} />
      <Card>
        <form onSubmit={(e) => void handleSubmit(e)} className="grid gap-4 sm:grid-cols-2">
          <Field label="Driver User ID"><Input required value={userId} onChange={(e) => setUserId(e.target.value)} className="font-mono" /></Field>
          <Field label="Licence No"><Input required value={licenceNo} onChange={(e) => setLicenceNo(e.target.value)} className="font-mono uppercase" /></Field>
          <Field label="Licence Class">
            <Select value={licenceClass} onChange={(e) => setLicenceClass(e.target.value)}>
              <option value="LIGHT">LIGHT</option>
              <option value="MEDIUM">MEDIUM</option>
              <option value="HEAVY">HEAVY</option>
            </Select>
          </Field>
          <Field label="Expiry Date"><Input type="date" required value={licenceExpiry} onChange={(e) => setLicenceExpiry(e.target.value)} /></Field>
          <div className="sm:col-span-2"><Button type="submit">Save Driver Profile</Button></div>
        </form>
      </Card>
    </div>
  );
}
