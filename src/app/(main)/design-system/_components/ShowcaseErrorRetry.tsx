'use client';

import { useState } from 'react';
import { ErrorState } from '@/shared/ui/ErrorState';

/**
 * `onRetry` is a callback, so this state needs a client leaf — the same reason
 * `ShowcaseToastSpecimen` is one. The retry count proves the handler fires; the
 * digest is the only diagnostic that ever reaches the screen.
 */
export const ShowcaseErrorRetry = () => {
  const [attempts, setAttempts] = useState(0);

  return (
    <div className="space-y-2">
      <ErrorState
        title="This page could not be loaded"
        description="Your library and reviews are safe — try again, or head back."
        digest="a1b2c3"
        headingLevel="h2"
        backHref="/library"
        backLabel="Back to library"
        onRetry={() => setAttempts((count) => count + 1)}
      />
      <p className="text-micro text-ink-subtle" aria-live="polite">
        Retries: {attempts}
      </p>
    </div>
  );
};
