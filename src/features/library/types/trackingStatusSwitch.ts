import type { ReactNode } from 'react';
import type { TrackedMedia } from '@/features/library/types/trackedMedia';

export type TrackingStatusSwitchProps = {
  media: TrackedMedia;
  /**
   * The watch group, drawn on the label row rather than beside the control: four
   * states need the full panel width to stay on one line, and "mark watched" is
   * the action that produces two of them.
   */
  action?: ReactNode;
};
