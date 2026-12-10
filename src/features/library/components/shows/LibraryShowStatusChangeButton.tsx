'use client';

import type { LibraryShowStatusChangeButtonProps } from '@/features/library/types/libraryShowStatusChangeButton';
import { showStatusFilters } from '@/features/show';
import { updateShowTrackingStatus } from '@/features/show';
import { ShowTrackingStatus } from '../../../../../generated/prisma/enums';
import { LibraryStatusChangeButton } from '@/features/library/components/LibraryStatusChangeButton';
import { DERIVED_SHOW_STATUSES } from '@/features/library/constants';

export const LibraryShowStatusChangeButton = ({
  showId,
  showStatus,
}: LibraryShowStatusChangeButtonProps) => (
  <LibraryStatusChangeButton
    entityId={showId}
    entityLabel="Show"
    currentStatus={showStatus}
    statusFilters={showStatusFilters}
    disabledKeys={DERIVED_SHOW_STATUSES}
    updateStatus={(id, key) => updateShowTrackingStatus(id, key as ShowTrackingStatus)}
  />
);
