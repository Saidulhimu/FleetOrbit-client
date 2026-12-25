import { cn } from '@/lib/utils';

interface FleetOrbitLogoProps {
  variant?: 'light' | 'dark';
  showWordmark?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const iconSizes = {
  sm: 28,
  md: 36,
  lg: 46,
};

/**
 * Final Fleet Orbit brand mark:
 * - Bold geometric F monogram legible down to 32×32 favicon
 * - Negative-space curved road sweeping upward through the F
 * - Subtle orbital arc conveying continuous movement
 * - Small Emerald Green location waypoint accent
 * Palette: Navy (#0B1B33) + Electric Blue (#2563EB) + Emerald Green (#10B981)
 */
export function FleetOrbitLogo({
  variant = 'light',
  showWordmark = true,
  size = 'md',
  className,
}: FleetOrbitLogoProps) {
  const px = iconSizes[size];
  const isLight = variant === 'light';

  return (
    <span className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <svg
        width={px}
        height={px}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <defs>
          {/* Negative-space curved road mask carved cleanly out of the geometric F */}
          <mask id="fo-road-cut">
            <rect width="64" height="64" fill="#FFFFFF" />
            {/* Curved road sweeping from bottom-left base up through the F */}
            <path
              d="M 14 54 C 14 38, 28 36, 48 20"
              stroke="#000000"
              strokeWidth="4.6"
              strokeLinecap="round"
            />
          </mask>
        </defs>

        {/* Rounded square Navy container */}
        <rect
          width="64"
          height="64"
          rx="16"
          fill="#0B1B33"
          stroke={isLight ? 'rgba(255,255,255,0.16)' : '#0B1B33'}
          strokeWidth="1.5"
        />

        {/* Subtle orbital movement arc wrapping bottom-right to top-right */}
        <path
          d="M 28 53 A 22 22 0 0 0 53 27"
          stroke="#10B981"
          strokeOpacity="0.9"
          strokeWidth="3.2"
          strokeLinecap="round"
        />

        {/* Bold geometric F monogram with negative-space curved road */}
        <g mask="url(#fo-road-cut)">
          {/* Vertical stem */}
          <rect x="16" y="13" width="12" height="39" rx="3.5" fill="#2563EB" />
          {/* Top bar */}
          <rect x="16" y="13" width="31" height="10.5" rx="3.5" fill="#2563EB" />
          {/* Middle bar */}
          <rect x="16" y="29" width="23" height="9.5" rx="3" fill="#FFFFFF" />
        </g>

        {/* Small Emerald Green location waypoint beacon at the orbit destination */}
        <circle cx="49" cy="18" r="5" fill="#10B981" stroke="#0B1B33" strokeWidth="2.2" />
      </svg>

      {showWordmark && (
        <span
          className={cn(
            'font-display font-bold tracking-tight leading-none',
            size === 'sm' ? 'text-base' : size === 'lg' ? 'text-2xl' : 'text-lg',
            isLight ? 'text-white' : 'text-orbit-navy',
          )}
        >
          Fleet<span className="text-electric-blue">Orbit</span>
        </span>
      )}
    </span>
  );
}
