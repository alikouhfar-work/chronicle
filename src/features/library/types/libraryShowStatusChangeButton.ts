import type { ShowTrackingStatus } from '../../../../generated/prisma/enums';

export type LibraryShowStatusChangeButtonProps = {
  showId: string;
  showStatus?: ShowTrackingStatus;
};
