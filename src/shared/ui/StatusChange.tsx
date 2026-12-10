'use client';

import { clsx } from 'clsx';
import type { StatusChangeProps } from '@/shared/types/statusChange';
import { Button } from '@/shared/ui/Button';

/**
 * The one state switcher: a segmented bar, not a pill row.
 *
 * The states are a set, so they share one frame: a hairline border at
 * `rounded-control` around segments at `rounded-xs`. The active segment takes the
 * design system's selected fill; the rest are labels until hovered. A state that is
 * derived elsewhere (a show is Watching because episodes were watched) is rendered
 * disabled rather than hidden — the set is still the truth, it just is not editable.
 *
 * The control is sized by its words, not by its container: 32px segments at the
 * dense control step, 10px horizontal padding, a 6px dot. It wraps as a group when
 * the row cannot hold it, which keeps it light on a phone and lets five filters sit
 * in one toolbar line on a desktop.
 */
export const StatusChange = <T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  disabledIds = [],
  pendingId = null,
  disabled = false,
  className,
}: StatusChangeProps<T>) => (
  <div
    role="group"
    aria-label={ariaLabel}
    className={clsx(
      'border-line bg-surface-raised inline-flex max-w-full min-w-0 flex-wrap gap-1 rounded-control border p-0.5',
      className,
    )}
  >
    {options.map((option) => {
      const isActive = option.id === value;
      const isDisabled = disabled || disabledIds.includes(option.id);
      const isPending = pendingId === option.id;
      const Icon = option.icon;

      return (
        <Button
          key={option.id}
          type="button"
          variant="ghost"
          tone="neutral"
          size="sm"
          aria-pressed={isActive}
          disabled={isDisabled}
          loading={isPending}
          onClick={() => onChange(option.id)}
          className={clsx(
            'h-control-sm items-center gap-1.5 rounded-xs px-2.5',
            isActive
              ? 'bg-selected font-bold text-on-selected shadow-card hover:bg-selected'
              : // A disabled state is dimmed and inert: no hover fill, no hover ink.
                // The current state keeps its selected contrast even when derived
                // (a show is Watching because the episodes were watched).
                isDisabled
                ? 'font-semibold text-ink-disabled'
                : 'font-semibold text-ink-muted hover:bg-surface-soft hover:text-ink',
          )}
        >
          {option.dotClassName ? (
            <span
              aria-hidden
              className={clsx(
                'size-1.5 shrink-0 rounded-pill',
                isDisabled ? 'bg-ink-disabled' : option.dotClassName,
              )}
            />
          ) : Icon ? (
            <Icon size={12} aria-hidden />
          ) : null}
          <span className="truncate">{option.label}</span>
        </Button>
      );
    })}
  </div>
);
