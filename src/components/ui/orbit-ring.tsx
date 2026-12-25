import { memo } from 'react';
import { formatVolumeFromMl, formatWeightFromGrams } from '@/lib/format';

interface OrbitRingProps {
  currentWeightG: number;
  maxWeightG: number;
  currentVolumeMl: number;
  maxVolumeMl: number;
  size?: number;
  showLegend?: boolean;
}

function getRingColor(pct: number): string {
  if (pct > 100) return '#B91C1C'; // Crimson over capacity
  if (pct >= 80) return '#B45309'; // Amber near capacity
  return '#15803D'; // Emerald healthy
}

/**
 * Signature Fleet Orbit component: dual-ring capacity gauge.
 * Outer ring = payload weight utilization (grams).
 * Inner ring = cargo volume utilization (ml).
 * Visual indicator only — server validation remains authoritative (BR-01, BR-02).
 */
export const OrbitRing = memo(function OrbitRing({
  currentWeightG,
  maxWeightG,
  currentVolumeMl,
  maxVolumeMl,
  size = 104,
  showLegend = true,
}: OrbitRingProps) {
  const weightPct = maxWeightG > 0 ? Math.round((currentWeightG / maxWeightG) * 1000) / 10 : 0;
  const volumePct = maxVolumeMl > 0 ? Math.round((currentVolumeMl / maxVolumeMl) * 1000) / 10 : 0;

  const center = size / 2;
  const outerRadius = center - 8;
  const innerRadius = center - 20;
  const outerCirc = 2 * Math.PI * outerRadius;
  const innerCirc = 2 * Math.PI * innerRadius;

  const outerOffset = outerCirc * (1 - Math.min(weightPct, 100) / 100);
  const innerOffset = innerCirc * (1 - Math.min(volumePct, 100) / 100);

  const outerColor = getRingColor(weightPct);
  const innerColor = getRingColor(volumePct);

  return (
    <div className="flex items-center gap-4">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="-rotate-90"
          role="img"
          aria-label={`Weight utilization ${weightPct} percent, volume utilization ${volumePct} percent`}
        >
          <circle
            cx={center}
            cy={center}
            r={outerRadius}
            fill="none"
            stroke="#E2E8F0"
            strokeWidth={7}
          />
          <circle
            cx={center}
            cy={center}
            r={outerRadius}
            fill="none"
            stroke={outerColor}
            strokeWidth={7}
            strokeLinecap="round"
            strokeDasharray={outerCirc}
            strokeDashoffset={outerOffset}
            className="transition-[stroke-dashoffset,stroke] duration-300 ease-out"
          />
          <circle
            cx={center}
            cy={center}
            r={innerRadius}
            fill="none"
            stroke="#E2E8F0"
            strokeWidth={6}
          />
          <circle
            cx={center}
            cy={center}
            r={innerRadius}
            fill="none"
            stroke={innerColor}
            strokeWidth={6}
            strokeLinecap="round"
            strokeDasharray={innerCirc}
            strokeDashoffset={innerOffset}
            className="transition-[stroke-dashoffset,stroke] duration-300 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-mono text-xs font-bold" style={{ color: outerColor }}>
            {weightPct}%
          </span>
          <span className="font-mono text-[10px] text-muted">WT</span>
        </div>
      </div>

      {showLegend && (
        <div className="space-y-1.5 text-xs">
          <div>
            <p className="font-medium text-ink">Weight (outer ring)</p>
            <p className="font-mono text-muted">
              {formatWeightFromGrams(currentWeightG)} / {formatWeightFromGrams(maxWeightG)} ({weightPct}%)
            </p>
          </div>
          <div>
            <p className="font-medium text-ink">Volume (inner ring)</p>
            <p className="font-mono text-muted">
              {formatVolumeFromMl(currentVolumeMl)} / {formatVolumeFromMl(maxVolumeMl)} ({volumePct}%)
            </p>
          </div>
        </div>
      )}
    </div>
  );
});
