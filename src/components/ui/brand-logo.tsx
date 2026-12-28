import Image from 'next/image';
import { cn } from '@/lib/utils';

interface FleetOrbitLogoProps {
  variant?: 'light' | 'dark';
  showWordmark?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const fullSizes = {
  sm: { width: 158, height: 38, className: 'h-9 w-auto' },
  md: { width: 190, height: 46, className: 'h-11 w-auto' },
  lg: { width: 248, height: 60, className: 'h-14 w-auto' },
};

const markSizes = {
  sm: 32,
  md: 40,
  lg: 48,
};

/**
 * Official Fleet Orbit brand logo:
 * - light variant: optimized white + electric blue + emerald lockup for Orbit Navy (#0B1B33) surfaces
 * - dark variant: optimized navy + electric blue + emerald lockup for light/white surfaces
 */
export function FleetOrbitLogo({
  variant = 'light',
  showWordmark = true,
  size = 'md',
  className,
}: FleetOrbitLogoProps) {
  if (!showWordmark) {
    const px = markSizes[size];
    return (
      <span className={cn('inline-flex items-center select-none', className)}>
        <Image
          src="/images/logo-mark.png"
          alt="Fleet Orbit"
          width={px}
          height={px}
          priority
          className="shrink-0 object-contain"
        />
      </span>
    );
  }

  const dims = fullSizes[size];
  const src = variant === 'light' ? '/images/logo-light.webp' : '/images/logo-dark.webp';

  return (
    <span className={cn('inline-flex items-center select-none', className)}>
      <Image
        src={src}
        alt="Fleet Orbit — Every load, in its right orbit."
        width={dims.width}
        height={dims.height}
        priority
        className={cn(dims.className, 'shrink-0 object-contain')}
      />
    </span>
  );
}
