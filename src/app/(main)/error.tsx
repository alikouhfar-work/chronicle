'use client';

import { useEffect } from 'react';
import { ErrorState } from '@/shared/ui/ErrorState';
import { logError } from '@/infra/logging/logger';
import type { RouteErrorProps } from '@/app/types/errors';

const MainError = ({ error, reset }: RouteErrorProps) => {
  useEffect(() => {
    // Diagnostics belong in the console/log sink, never in the user's face.
    logError({ event: 'route.error', route: 'main', digest: error.digest, error });
  }, [error]);

  return (
    <ErrorState
      digest={error.digest}
      onRetry={reset}
      backHref="/library"
      backLabel="Back to library"
      className="animate-fade-in"
    />
  );
};

export default MainError;
