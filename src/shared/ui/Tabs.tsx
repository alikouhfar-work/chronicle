'use client';

import { useRef } from 'react';
import type { KeyboardEvent } from 'react';
import { clsx } from 'clsx';
import { TAB_NAV_KEYS } from '@/shared/constants/tabs';
import { tabClass } from '@/shared/lib/tabClass';
import { Button } from '@/shared/ui/Button';
import { TabDecoration } from '@/shared/ui/TabDecoration';
import type { TabsProps } from '@/shared/types/tabs';

/**
 * The shared tab strip: an underline on a hairline, never a row of pills and never a
 * boxed button.
 *
 * A tab is a *label on a panel*, so it is drawn as a label: a 2px rule under the
 * active word and a hairline under the row. The pill version made two tabs look like
 * two buttons that happened to sit together; a boxed border made the rule sit inside
 * a rectangle. Both are gone — the rule under the word is the active indicator.
 *
 * Keyboard behaviour is part of the component, not the call site: roving tabindex
 * (only the active tab is tabbable), arrows wrap, Home/End jump, and selection
 * follows focus — the WAI-ARIA tabs pattern.
 */
export const Tabs = <T extends string>({
  items,
  value,
  onChange,
  ariaLabel,
  bordered = true,
  className,
}: TabsProps<T>) => {
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});
  const activeIndex = Math.max(
    items.findIndex((item) => item.id === value),
    0,
  );

  const selectAt = (index: number): void => {
    if (items.length === 0) return;
    const wrapped = ((index % items.length) + items.length) % items.length;
    const item = items[wrapped];
    if (!item) return;
    onChange(item.id);
    refs.current[item.id]?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
    if (!TAB_NAV_KEYS.includes(event.key)) return;
    event.preventDefault();

    if (event.key === 'ArrowRight') selectAt(activeIndex + 1);
    else if (event.key === 'ArrowLeft') selectAt(activeIndex - 1);
    else if (event.key === 'Home') selectAt(0);
    else selectAt(items.length - 1);
  };

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      onKeyDown={handleKeyDown}
      className={clsx(
        'flex flex-wrap items-center gap-x-5',
        bordered && 'border-b border-line',
        className,
      )}
    >
      {items.map((item) => {
        const isActive = item.id === value;

        return (
          <Button
            key={item.id}
            ref={(element) => {
              refs.current[item.id] = element;
            }}
            id={item.domId}
            type="button"
            role="tab"
            variant="link"
            tone="neutral"
            aria-selected={isActive}
            aria-controls={item.controls}
            tabIndex={isActive ? 0 : -1}
            onClick={() => onChange(item.id)}
            // A tab is a label with one rule under it, not a boxed control: the
            // shared button's 1px boundary is removed on the top and both sides, and
            // `tabClass` re-adds only the 2px bottom rule (the active indicator).
            className={clsx(
              tabClass(isActive),
              'rounded-none border-x-0 border-t-0 hover:no-underline',
            )}
          >
            <TabDecoration item={item} isActive={isActive} />
          </Button>
        );
      })}
    </div>
  );
};
