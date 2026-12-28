'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

/**
 * Lightweight, zero-dependency scroll reveal using IntersectionObserver.
 * Disconnects after first reveal so scroll performance stays silky at 60fps.
 */
export function RevealOnScroll({
  children,
  className,
  delayMs = 0,
}: {
  children: ReactNode;
  className?: string;
  delayMs?: number;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const first = entries[0];
        if (first?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -32px 0px' },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      data-visible={visible ? 'true' : 'false'}
      style={delayMs > 0 ? { transitionDelay: `${delayMs}ms` } : undefined}
      className={cn('fo-reveal', className)}
    >
      {children}
    </div>
  );
}

/**
 * GPU-friendly animated numeric counter triggered once when visible in viewport.
 */
export function AnimatedCounter({
  target,
  decimals = 0,
  suffix = '',
  durationMs = 1100,
  className,
}: {
  target: number;
  decimals?: number;
  suffix?: string;
  durationMs?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const [display, setDisplay] = useState(() => target.toFixed(decimals));
  const startedRef = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      setDisplay(target.toFixed(decimals));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !startedRef.current) {
          startedRef.current = true;
          observer.disconnect();
          const start = performance.now();

          function tick(now: number) {
            const progress = Math.min(1, (now - start) / durationMs);
            // Smooth ease-out cubic
            const eased = 1 - Math.pow(1 - progress, 3);
            setDisplay((target * eased).toFixed(decimals));
            if (progress < 1) {
              requestAnimationFrame(tick);
            } else {
              setDisplay(target.toFixed(decimals));
            }
          }

          requestAnimationFrame(tick);
        }
      },
      { threshold: 0.25 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [target, decimals, durationMs]);

  return (
    <span ref={ref} className={className}>
      {display}
      {suffix}
    </span>
  );
}
