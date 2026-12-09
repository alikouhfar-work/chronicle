'use client';

import { useState } from 'react';
import { useServerAction } from '@/shared/hooks/useServerAction';
import { StatusChange } from '@/shared/ui/StatusChange';
import { TRACKING_STATUS_DOT } from '@/features/library/constants';
import type { LibraryStatusChangeButtonProps } from '@/features/library/types/libraryStatusChangeButton';

/**
 * The tracking state, as the shared segmented control.
 *
 * One button per state became one control over the set: the states are exclusive,
 * so drawing them as four independent buttons made a single decision look like
 * four. The wrapper keeps the entity-specific parts — which server action runs and
 * which states are derived (a show is Watching because episodes were watched) — and
 * `StatusChange` owns the shape.
 */
export const LibraryStatusChangeButton = ({
  entityId,
  entityLabel,
  currentStatus,
  statusFilters,
  disabledKeys = [],
  updateStatus,
}: LibraryStatusChangeButtonProps) => {
  const [pendingKey, setPendingKey] = useState<string | null>(null);
  const { execute: changeStatus, isPending } = useServerAction(
    (key: string) => updateStatus(entityId, key),
    {
      successMessage: 'Tracking status updated.',
      errorMessage: `Couldn’t update the ${entityLabel.toLowerCase()} status. Please try again.`,
    },
  );

  return (
    <StatusChange
      ariaLabel={`Change ${entityLabel.toLowerCase()} status`}
      value={currentStatus}
      disabledIds={disabledKeys}
      pendingId={isPending ? pendingKey : null}
      options={statusFilters.map((filter) => ({
        id: filter.key,
        label: filter.title,
        dotClassName: TRACKING_STATUS_DOT[filter.key],
      }))}
      onChange={(key) => {
        setPendingKey(key);
        changeStatus(key);
      }}
    />
  );
};
