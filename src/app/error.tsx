'use client';

import { useEffect } from 'react';
import { ErrorState } from '@/components/ui/states';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Unhandled UI error:', error);
  }, [error]);

  return (
    <div className="mx-auto max-w-2xl px-6 py-20">
      <ErrorState
        title="Something went wrong"
        message={error.message || 'An unexpected rendering error occurred.'}
        onRetry={reset}
      />
    </div>
  );
}
