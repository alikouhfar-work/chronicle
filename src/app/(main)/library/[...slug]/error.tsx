'use client';

import { useEffect } from 'react';
import { ErrorState } from '@/shared/ui/ErrorState';
import { logError } from '@/infra/logging/logger';
import type { RouteErrorProps } from '@/app/types/errors';

const LibraryDetailsError = ({ error, reset }: RouteErrorProps) => {
  useEffect(() => {
    logError({ event: 'route.error', route: 'library.details', digest: error.digest, error });
  }, [error]);

  return (
    <ErrorState
      title="This title could not be loaded"
      description="The title, its seasons, or its reviews failed to load. Nothing was changed — retry, or go back to your library."
      digest={error.digest}
      onRetry={reset}
      backHref="/library"
      backLabel="Back to library"
      className="animate-fade-in my-8"
    />
  );
};

export default LibraryDetailsError;
