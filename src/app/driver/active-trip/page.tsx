'use client';

import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Navigation, Radio } from 'lucide-react';
import { Button, Card, Field, Input } from '@/components/ui/primitives';
import { EmptyState, ErrorState, PageSkeleton } from '@/components/ui/states';
import { StatusBadge } from '@/components/ui/status-badge';
import { PageHeader } from '@/components/ui/telemetry';
import { useToast } from '@/components/ui/toast';
import { apiRequest } from '@/lib/api-client';
import type { TripRecord } from '@/types/domain';

export default function DriverActiveTripPage() {
  const queryClient = useQueryClient();
  const { pushToast } = useToast();
  const [odoKm, setOdoKm] = useState('');
  const [gpsStatus, setGpsStatus] = useState<string>('Idle');

  const query = useQuery({
    queryKey: ['driver-trips'],
    queryFn: () => apiRequest<TripRecord[]>('/trips'),
  });

  if (query.isLoading) return <PageSkeleton />;
  if (query.isError) return <ErrorState message={query.error.message} />;

  const trip = (query.data?.data ?? []).find((t) =>
    ['ACCEPTED', 'IN_PROGRESS', 'PAUSED'].includes(t.status),
  );

  if (!trip) {
    return <EmptyState title="No active trip in progress" description="Accept an assignment from Driver Home to begin." />;
  }

  async function startTrip() {
    try {
      await apiRequest(`/trips/${trip!.id}/start`, {
        method: 'POST',
        body: { startOdoKm: Number(odoKm || trip!.vehicle?.odometerKm || 0) },
      });
      await queryClient.invalidateQueries({ queryKey: ['driver-trips'] });
      pushToast({ variant: 'success', title: 'Trip started!' });
    } catch (error) {
      pushToast({ variant: 'error', title: 'Could not start trip', description: error instanceof Error ? error.message : 'Error' });
    }
  }

  async function sendBrowserGps() {
    if (!navigator.geolocation) {
      setGpsStatus('Browser geolocation not supported');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          await apiRequest(`/trips/${trip!.id}/location`, {
            method: 'POST',
            body: {
              lat: pos.coords.latitude,
              lng: pos.coords.longitude,
              accuracyM: pos.coords.accuracy,
              source: 'GPS',
            },
          });
          setGpsStatus(`Live GPS sent (${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)})`);
        } catch (error) {
          setGpsStatus(error instanceof Error ? error.message : 'GPS send failed');
        }
      },
      () => setGpsStatus('Location permission denied'),
    );
  }

  async function sendSimulatedDemoPing() {
    try {
      const lat = 23.7644 + (Math.random() - 0.5) * 0.04;
      const lng = 90.3917 + (Math.random() - 0.5) * 0.04;
      await apiRequest(`/trips/${trip!.id}/location`, {
        method: 'POST',
        body: { lat, lng, source: 'SIMULATED' },
      });
      setGpsStatus(`SIMULATED demo point sent (${lat.toFixed(4)}, ${lng.toFixed(4)})`);
      pushToast({ variant: 'info', title: 'SIMULATED GPS ping recorded', description: 'Explicitly labelled SIMULATED in database.' });
    } catch (error) {
      pushToast({ variant: 'error', title: 'Simulator blocked', description: error instanceof Error ? error.message : 'Error' });
    }
  }

  async function completeTrip() {
    try {
      await apiRequest(`/trips/${trip!.id}/complete`, {
        method: 'POST',
        body: { endOdoKm: Number(odoKm || (trip!.startOdoKm ?? 0) + 1) },
      });
      await queryClient.invalidateQueries({ queryKey: ['driver-trips'] });
      pushToast({ variant: 'success', title: 'Trip completed!' });
    } catch (error) {
      pushToast({ variant: 'error', title: 'Cannot complete trip', description: error instanceof Error ? error.message : 'Error' });
    }
  }

  return (
    <div className="mx-auto max-w-xl space-y-5">
      <PageHeader title={trip.code} description="Mobile-first trip execution & honest GPS sharing." actions={<StatusBadge status={trip.status} />} />

      <Card className="space-y-4">
        <Field label="Odometer reading (km)">
          <Input type="number" min={0} value={odoKm} onChange={(e) => setOdoKm(e.target.value)} placeholder={String(trip.vehicle?.odometerKm ?? 0)} className="font-mono" />
        </Field>
        {trip.status === 'ACCEPTED' && (
          <Button size="lg" className="w-full" onClick={() => void startTrip()}>Start Trip</Button>
        )}
        {trip.status === 'IN_PROGRESS' && (
          <div className="space-y-3">
            <Button size="lg" className="w-full" onClick={() => void sendBrowserGps()}>
              <Navigation className="h-4 w-4" />
              Share Live Browser GPS
            </Button>
            <Button size="lg" variant="outline" className="w-full" onClick={() => void sendSimulatedDemoPing()}>
              <Radio className="h-4 w-4 text-status-warning" />
              Send SIMULATED Demo Ping
            </Button>
            <p className="rounded bg-canvas px-3 py-2 font-mono text-xs text-muted">Status: {gpsStatus}</p>
            <Button size="lg" variant="secondary" className="w-full" onClick={() => void completeTrip()}>
              Complete Trip
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
}
