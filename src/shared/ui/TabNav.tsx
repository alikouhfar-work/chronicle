'use client';

import Link from 'next/link';
import { clsx } from 'clsx';
import { tabClass } from '@/shared/lib/tabClass';
import { TabDecoration } from '@/shared/ui/TabDecoration';
import type { TabNavProps } from '@/shared/types/tabs';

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
