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
  lg: 44,
};

/**
 * Custom geometric brand mark for Fleet Orbit:
 * Dual interlocking orbital arcs representing weight/volume balance and active routing,
 * anchored by a Signal Orange beacon node and forward vector arrow.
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
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Background badge */}
        <rect
          width="48"
          height="48"
          rx="12"
          fill={isLight ? 'rgba(255,255,255,0.08)' : '#0B1B33'}
          stroke={isLight ? 'rgba(255,255,255,0.16)' : '#0B1B33'}
          strokeWidth="1.5"
        />
        {/* Outer precision orbit ring */}
        <circle
          cx="24"
          cy="24"
          r="15"
          stroke={isLight ? '#FFFFFF' : '#FFFFFF'}
          strokeOpacity="0.25"
          strokeWidth="2.5"
        />
        {/* Active outer arc (teal/cyan motion) */}
        <path
          d="M 13.5 14 A 15 15 0 0 1 38 24"
          stroke="#14B8A6"
          strokeWidth="2.75"
          strokeLinecap="round"
        />
        {/* Tilted orbital ellipse */}
        <ellipse
          cx="24"
          cy="24"
          rx="16"
          ry="7.5"
          transform="rotate(-32 24 24)"
          stroke="#F2600C"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        {/* Forward arrow / navigation delta core */}
        <path
          d="M 18 29 L 29.5 17.5 M 29.5 17.5 L 22 17.5 M 29.5 17.5 L 29.5 25"
          stroke="#FFFFFF"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Signal Orange orbital beacon */}
        <circle cx="37.5" cy="14" r="3.5" fill="#F2600C" stroke="#0B1B33" strokeWidth="1.5" />
      </svg>

      {showWordmark && (
        <span
          className={cn(
            'font-display font-bold tracking-tight leading-none',
            size === 'sm' ? 'text-base' : size === 'lg' ? 'text-2xl' : 'text-lg',
            isLight ? 'text-white' : 'text-orbit-navy',
          )}
        >
          Fleet<span className="text-orbit-accent">Orbit</span>
        </span>
      )}
    </span>
  );
}
