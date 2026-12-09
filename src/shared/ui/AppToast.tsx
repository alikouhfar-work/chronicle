'use client';

import { IconAlertCircle, IconCheck, IconInfoCircle } from '@tabler/icons-react';
import { clsx } from 'clsx';
import type { AppToastProps, AppToastTone } from '@/shared/types/appToast';

/**
 * The toast is a status surface, not a floating card: a hairline frame, a
 * rectangular icon tile, an edge rail in the tone's colour, and the action as a
 * real control at the 32px step. The previous version carried a pill icon chip, a
 * `rounded-pill` action and a raw `shadow-black` — three shapes the design system
 * does not have.
 *
 * It sits at `surface-raised` rather than `surface-sunken` because it floats over
 * the page's own cards; the rail tells the tones apart at a glance when two toasts
 * stack, and the icon carries the same state for anyone who cannot see the colour.
 */
const TONE_STYLES: Record<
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

export const AppToast = ({ tone, title, message, action }: AppToastProps) => {
  const { rail, chip, Icon } = TONE_STYLES[tone];

  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className="animate-fade-in relative flex w-[calc(100vw-2rem)] max-w-sm items-start gap-3 overflow-hidden rounded-card border border-line bg-surface-raised p-4 font-sans shadow-panel"
    >
      <span aria-hidden className={clsx('absolute inset-y-0 left-0 w-0.5', rail)} />

      <span
        className={clsx('mt-0.5 grid size-8 shrink-0 place-items-center rounded-xs border', chip)}
      >
        <Icon size={16} aria-hidden />
      </span>

      <div className="min-w-0 flex-1 pt-0.5">
        <p className="text-sm leading-tight font-bold tracking-tight text-ink">{title}</p>
        {message && (
          <p className="mt-1 text-xs leading-relaxed break-words text-ink-muted">{message}</p>
        )}
      </div>

      {action && (
        <button
          type="button"
          onClick={action.onClick}
          className="h-control-sm shrink-0 cursor-pointer rounded-control border border-line-control bg-surface-soft px-3 text-micro font-semibold text-ink transition-colors hover:border-line-strong hover:bg-surface-soft-hover"
        >
          {action.label}
        </button>
      )}
    </div>
  );
};
