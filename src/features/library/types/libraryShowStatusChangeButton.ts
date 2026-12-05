import type { ShowStatusFilter } from '@/features/show';
import type { ShowTrackingStatus } from '../../../../generated/prisma/enums';

export type LibraryShowStatusChangeButtonProps = {
  showId: string;
  statusFilter: ShowStatusFilter;
  showStatus?: ShowTrackingStatus;
};