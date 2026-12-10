'use client';

import Link, { useLinkStatus } from 'next/link';
import { IconLoader2 } from '@tabler/icons-react';
import { HEADER_NAV_ICON_SIZE } from '@/app/_components/constants';
import type { HeaderNavLinkProps } from './types/headerNav';

/**
 * The link's own pending state, read from the router rather than tracked by hand.
 *
 * `useLinkStatus` must run inside the `<Link>`, so the tab is its own component —
 * one hook per link, which is also why this is not inlined into the nav map.
 *
 * The previous version stored `{ href, from }` in the nav's state on click and
 * cleared it only by comparing `from` against the current pathname. That looks
 * self-clearing and is not: navigating A → B left `{href: A, from: B}` behind, so
 * the next time you visited B the Dashboard tab matched again and spun forever.
 * The framework's signal is true only while a navigation is actually in flight.
 */
export const HeaderNavLink = ({ item, activeTab }: HeaderNavLinkProps) => {
  const { pending } = useLinkStatus();
  const Icon = item.icon;

  return (
    <Link
      href={item.href}
      aria-current={activeTab ? 'page' : undefined}
      aria-busy={pending}
      className={`flex cursor-pointer items-center space-x-2 rounded-pill px-5 py-2 text-xs font-semibold tracking-tight transition-colors duration-200 ${
        activeTab
          ? 'bg-accent font-bold text-on-accent shadow-glow'
          : 'text-ink-muted hover:bg-surface-soft hover:text-ink'
      }`}
    >
      {pending ? (
        <IconLoader2 size={HEADER_NAV_ICON_SIZE} className="animate-spin" />
      ) : (
        <Icon size={HEADER_NAV_ICON_SIZE} className={activeTab ? 'text-on-accent' : 'text-ink-muted'} />
      )}
      <span>{item.title}</span>
    </Link>
  );
};
