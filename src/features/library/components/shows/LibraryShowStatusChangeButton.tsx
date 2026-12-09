'use client';

import type { LibraryShowStatusChangeButtonProps } from '@/features/library/types/libraryShowStatusChangeButton';
import { showStatusFilters } from '@/features/show';
import { updateShowTrackingStatus } from '@/features/show';
import { ShowTrackingStatus } from '../../../../../generated/prisma/enums';
import { LibraryStatusChangeButton } from '@/features/library/components/LibraryStatusChangeButton';

/**
 * Watching and Completed are derived for a show: they follow the episodes that
 * were actually watched, so choosing them by hand would be a status the app cannot
 * keep true. They stay visible in the control so the set reads as one list.
 */
const DERIVED: readonly string[] = [ShowTrackingStatus.WATCHING, ShowTrackingStatus.COMPLETED];

export const LibraryShowStatusChangeButton = ({
  showId,
  showStatus,
}: LibraryShowStatusChangeButtonProps) => (
  <LibraryStatusChangeButton
    entityId={showId}
    entityLabel="Show"
    currentStatus={showStatus}
    statusFilters={showStatusFilters}
    disabledKeys={DERIVED}
    updateStatus={(id, key) => updateShowTrackingStatus(id, key as ShowTrackingStatus)}
  />
);
