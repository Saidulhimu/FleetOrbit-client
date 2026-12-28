'use client';

import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { MapMarkerPoint } from './map-panel';

const COLOR_HEX: Record<NonNullable<MapMarkerPoint['color']>, string> = {
  navy: '#0B1B33',
  orange: '#C2410C',
  teal: '#0F766E',
  red: '#B91C1C',
};

export default function LeafletMapInner({
  markers,
  polyline,
  heightClass = 'h-[380px]',
}: {
  markers: MapMarkerPoint[];
  polyline?: Array<[number, number]>;
  heightClass?: string;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    if (!mapRef.current) {
      const initialCenter: [number, number] = markers[0]
        ? [markers[0].lat, markers[0].lng]
        : [23.7644, 90.3917];
      mapRef.current = L.map(el).setView(initialCenter, markers.length > 0 ? 11 : 7);

      const tileUrl =
        process.env.NEXT_PUBLIC_MAP_TILE_URL ?? 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
      const attribution =
        process.env.NEXT_PUBLIC_MAP_ATTRIBUTION ?? '&copy; OpenStreetMap contributors';
      L.tileLayer(tileUrl, { attribution, maxZoom: 18 }).addTo(mapRef.current);
    }

    const map = mapRef.current;
    const layerGroup = L.layerGroup().addTo(map);

    const bounds: Array<[number, number]> = [];
    for (const marker of markers) {
      const color = COLOR_HEX[marker.color ?? 'navy'];
      const popupEl = document.createElement('div');
      const strongEl = document.createElement('strong');
      strongEl.textContent = marker.label;
      popupEl.appendChild(strongEl);
      if (marker.sublabel) {
        popupEl.appendChild(document.createElement('br'));
        const spanEl = document.createElement('span');
        spanEl.textContent = marker.sublabel;
        popupEl.appendChild(spanEl);
      }

      L.circleMarker([marker.lat, marker.lng], {
        radius: 8,
        fillColor: color,
        color: '#FFFFFF',
        weight: 2,
        opacity: 1,
        fillOpacity: 0.95,
      })
        .bindPopup(popupEl)
        .addTo(layerGroup);
      bounds.push([marker.lat, marker.lng]);
    }

    if (polyline && polyline.length > 1) {
      L.polyline(polyline, { color: '#0F766E', weight: 4, opacity: 0.85 }).addTo(layerGroup);
      bounds.push(...polyline);
    }

    if (bounds.length > 1) {
      map.fitBounds(bounds, { padding: [32, 32] });
    } else if (bounds[0]) {
      map.setView(bounds[0], 12);
    }

    return () => {
      layerGroup.remove();
    };
  }, [markers, polyline]);

  useEffect(() => {
    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`w-full overflow-hidden rounded-lg border border-border-subtle ${heightClass}`}
      aria-label="Fleet map"
    />
  );
}
