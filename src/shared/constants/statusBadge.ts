import type { StatusTone } from '@/shared/types/statusBadge';

/** The tone list, in the order the gallery and any future picker should show it. */
export const STATUS_TONES = [
  'neutral',
  'accent',
  'success',
  'warning',
  'danger',
  'info',
] as const satisfies readonly StatusTone[];

/**
 * One row per tone: the chip's frame/ink and the dot that carries the same state
 * without colour. `rounded-xs` is deliberate — a status is a label, not a pill;
 * the pill radius belongs to avatars and counters.
 *
 * Keyed by the union, so adding a tone without a row fails `tsc` here and in the
 * gallery instead of rendering an unstyled chip.
 */
export const STATUS_TONE_STYLES: Record<StatusTone, { frame: string; dot: string }> = {
  neutral: { frame: 'border-line bg-surface-soft text-ink-secondary', dot: 'bg-ink-subtle' },
  accent: { frame: 'border-accent-line bg-accent-soft text-accent-tint', dot: 'bg-accent-strong' },
  success: { frame: 'border-success/30 bg-success-soft text-success', dot: 'bg-success' },
  warning: { frame: 'border-warning/30 bg-warning-soft text-warning', dot: 'bg-warning' },
  danger: { frame: 'border-danger/30 bg-danger-soft text-danger', dot: 'bg-danger' },
  info: { frame: 'border-info/30 bg-info-soft text-info', dot: 'bg-info' },
};

/**
 * The dot alone, for a control that marks the same states without a chip: the
 * status switcher, the library filter tabs. One tone, one dot, everywhere.
 */
export const STATUS_TONE_DOTS: Record<StatusTone, string> = {
  neutral: 'bg-ink-subtle',
  accent: 'bg-accent-strong',
  success: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-danger',
  info: 'bg-info',
};
