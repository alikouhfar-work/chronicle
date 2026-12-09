'use client';

import { useRef } from 'react';
import type { KeyboardEvent } from 'react';
import Link from 'next/link';
import { clsx } from 'clsx';
import type { TabItem, TabNavProps, TabsProps } from '@/shared/types/tabs';

const NAV_KEYS = ['ArrowLeft', 'ArrowRight', 'Home', 'End'];

/**
 * The one tab label, shared by the stateful strip and the link strip, so the two
 * cannot drift: a 2px rule under the active word, a 14px icon, a rectangular
 * counter at `rounded-xs`.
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

  return (
    <>
      {item.dotClassName ? (
        <span aria-hidden className={clsx('size-1.5 shrink-0 rounded-pill', item.dotClassName)} />
      ) : null}
      {Icon ? <Icon size={14} className={isActive ? 'text-accent-ink' : 'text-ink-subtle'} /> : null}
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
 * The shared tab strip: an underline on a hairline, never a row of pills.
 *
 * A tab is a *label on a panel*, so it is drawn as a label: a 2px rule under the
 * active word and a hairline under the row. The pill version made two tabs look
 * like two buttons that happened to sit together, which is the shape this replaces
 * on both the profile shelf and the media page.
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
          <button
            key={item.id}
            ref={(element) => {
              refs.current[item.id] = element;
            }}
            id={item.domId}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-controls={item.controls}
            tabIndex={isActive ? 0 : -1}
            onClick={() => onChange(item.id)}
            className={tabClass(isActive)}
          >
            <TabDecoration item={item} isActive={isActive} />
          </button>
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
