import { IconAlertCircle, IconCheck, IconInfoCircle } from '@tabler/icons-react';
import type { AppToastTone } from '@/shared/types/appToast';

/**
 * A tone has three facts: the edge rail's fill, the icon tile's boundary and ink, and
 * the glyph. Keyed by the tone union, so a new tone fails `tsc` until it has all
 * three — and the glyph carries the same state as the colour for anyone who cannot
 * see it.
 */
export const APP_TOAST_TONE_STYLES: Record<
  AppToastTone,
  { rail: string; chip: string; Icon: typeof IconCheck }
> = {
  success: {
    rail: 'bg-success',
    chip: 'border-success/30 bg-success-soft text-success',
    Icon: IconCheck,
  },
  error: {
    rail: 'bg-danger',
    chip: 'border-danger/30 bg-danger-soft text-danger',
    Icon: IconAlertCircle,
  },
  info: {
    rail: 'bg-info',
    chip: 'border-info/30 bg-info-soft text-info',
    Icon: IconInfoCircle,
  },
};
