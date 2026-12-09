'use client';

import { clsx } from 'clsx';
import { IconLoader2 } from '@tabler/icons-react';
import type { StatusChangeProps } from '@/shared/types/statusChange';

/**
 * The set's columns, by size. Four states need about 24rem to sit on one line, so
 * below that they read as 2×2 — a deliberate two-by-two pad, not a ragged wrap;
 * three states fit across at any width.
 */
const columnsFor = (count: number): string => {
  if (count === 1) return 'grid-cols-1';
  if (count === 2) return 'grid-cols-2';
  if (count === 3) return 'grid-cols-3';
  return 'grid-cols-4 @max-[24rem]:grid-cols-2';
};

/**
 * The one state switcher: a segmented bar, not a pill row.
 *
 * Four states are a set, so they share one frame: a hairline border at
 * `rounded-control` around segments at `rounded-xs`. The active segment takes the
 * design system's selected fill; the rest are labels until hovered. A state that is
 * derived elsewhere (a show is Watching because episodes were watched) is rendered
 * disabled rather than hidden — the set is still the truth, it just is not editable.
 *
 * The frame is a container: the column count answers the space the control was
 * given, not the viewport, because the same control sits in a full-width panel and
 * in a gallery card.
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
  <div className="@container w-full max-w-full min-w-0">
    <div
      role="group"
      aria-label={ariaLabel}
      className={clsx(
        'grid w-full gap-1 rounded-control border border-line bg-surface-raised p-1',
        columnsFor(options.length),
        className,
      )}
    >
      {options.map((option) => {
        const isActive = option.id === value;
        const isDisabled = disabled || disabledIds.includes(option.id);
        const isPending = pendingId === option.id;
        const Icon = option.icon;

        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={isActive}
            disabled={isDisabled}
            aria-busy={isPending}
            onClick={() => onChange(option.id)}
            className={clsx(
              'inline-flex h-control items-center justify-center gap-1.5 rounded-xs px-2 text-xs transition-colors motion-reduce:transition-none',
              isActive
                ? 'bg-selected font-bold text-on-selected shadow-card'
                : 'font-semibold text-ink-muted hover:bg-surface-soft hover:text-ink',
              // A disabled state is dimmed only when it is not the current one: a
              // derived "Watching" is still the truth, so it keeps the selected
              // contrast; the other derived states fade out of reach.
              isDisabled &&
                !isActive &&
                'text-ink-disabled hover:bg-transparent hover:text-ink-disabled opacity-60',
              isDisabled && 'cursor-not-allowed',
              isPending && 'cursor-wait opacity-80',
              !isDisabled && !isPending && 'cursor-pointer',
            )}
          >
            {isPending ? (
              <IconLoader2
                size={12}
                className="animate-spin motion-reduce:animate-none"
                aria-hidden
              />
            ) : option.dotClassName ? (
              <span
                aria-hidden
                className={clsx(
                  'size-1.5 shrink-0 rounded-pill',
                  isDisabled ? 'bg-ink-disabled' : option.dotClassName,
                )}
              />
            ) : Icon ? (
              <Icon size={13} aria-hidden />
            ) : null}
            <span className="truncate">{option.label}</span>
          </button>
        );
      })}
    </div>
  </div>
);
