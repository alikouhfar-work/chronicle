'use client';

import { useRef } from 'react';
import type { KeyboardEvent } from 'react';
import Link from 'next/link';
import { clsx } from 'clsx';
import type { TabItem, TabNavProps, TabsProps } from '@/shared/types/tabs';
import { Button } from '@/shared/ui/Button';

const NAV_KEYS = ['ArrowLeft', 'ArrowRight', 'Home', 'End'];

/**
 * The one tab label, shared by the stateful strip and the link strip, so the two
 * cannot drift: a 2px rule under the active word, a 14px icon, a rectangular
 * counter at `rounded-xs`.
 *
 * The rule is the active indicator, and it is the only edge a tab has: the shared
 * button's 1px box is removed on the top and both sides, so the strip's own hairline
 * and this rule are all that is drawn.
 */
const tabClass = (isActive: boolean): string =>
  clsx(
    '-mb-px inline-flex min-h-11 cursor-pointer items-center gap-1.5 border-b-2 px-0.5 text-xs transition-colors motion-reduce:transition-none',
    isActive
      ? 'border-accent-strong font-bold text-ink'
      : 'border-transparent font-semibold text-ink-muted hover:border-line-strong hover:text-ink-secondary',
  );

const TabDecoration = <T extends string>({
  item,
  isActive,
}: {
  item: TabItem<T>;
  isActive: boolean;
}) => {
  const Icon = item.icon;
  const iconInk = isActive ? 'text-accent-ink' : 'text-ink-subtle';

  return (
    <>
      {item.dotClassName ? (
        <span aria-hidden className={clsx('size-1.5 shrink-0 rounded-pill', item.dotClassName)} />
      ) : null}
      {item.iconNode ? (
        <span className={clsx('inline-flex shrink-0', iconInk)}>{item.iconNode}</span>
      ) : Icon ? (
        <Icon size={14} className={iconInk} />
      ) : null}
      {item.label}
      {typeof item.count === 'number' ? (
        <span
          className={clsx(
            'rounded-xs px-1.5 py-0.5 text-micro font-bold tabular-nums',
            isActive ? 'bg-accent-soft text-accent-ink' : 'bg-surface-soft text-ink-muted',
          )}
        >
          {item.count}
        </span>
      ) : null}
    </>
  );
};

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
    if (!NAV_KEYS.includes(event.key)) return;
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

/**
 * The same strip for tabs that are addresses, not state.
 *
 * The graph and the library's media switch are two URLs, so the strip is a `<nav>`
 * of links with `aria-current="page"` — the tab ARIA pattern would promise an
 * in-page panel that does not exist. Nothing else about the look changes, because
 * both consumers read `tabClass`.
 */
export const TabNav = <T extends string>({
  items,
  activeId,
  ariaLabel,
  bordered = true,
  className,
}: TabNavProps<T>) => (
  <nav
    aria-label={ariaLabel}
    className={clsx(
      'flex flex-wrap items-center gap-x-5',
      bordered && 'border-b border-line',
      className,
    )}
  >
    {items.map((item) => {
      const isActive = item.id === activeId;

      return (
        <Link
          key={item.id}
          href={item.href}
          aria-current={isActive ? 'page' : undefined}
          className={tabClass(isActive)}
        >
          <TabDecoration item={item} isActive={isActive} />
        </Link>
      );
    })}
  </nav>
);
