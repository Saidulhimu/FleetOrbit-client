'use client';

import dynamic from 'next/dynamic';
import { Skeleton } from './states';

export interface MapMarkerPoint {
  id: string;
  label: string;
  sublabel?: string;
  lat: number;
  lng: number;
  color?: 'navy' | 'orange' | 'teal' | 'red';
}

const LeafletMapInner = dynamic(() => import('./map-panel-inner'), {
  ssr: false,
  loading: () => <Skeleton className="h-[380px] w-full rounded-lg" />,
});

/**
 * Client-only Leaflet map wrapper preventing Next.js SSR window errors.
 */
export function MapPanel(props: {
  markers: MapMarkerPoint[];
  polyline?: Array<[number, number]>;
  heightClass?: string;
}) {
  return <LeafletMapInner {...props} />;
}
