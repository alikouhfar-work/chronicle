'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { IconBell, IconUser } from '@tabler/icons-react';
import type { HeaderActionsProps } from '@/app/_components/types/header';
import { SearchCommandPalette } from '@/app/_components/SearchCommandPalette';
import { SearchPaletteTrigger } from '@/app/_components/SearchPaletteTrigger';

/**
 * Interactive account actions.
 *
 * Search owns the header's primary slot; Notifications became its own page and keeps
 * a bell icon as the unread entry point. The popover is gone because it could not
 * keep history: a page can.
 *
 * ⌘K is bound inside the palette, so the shortcut works wherever this header mounts.
 */
export const HeaderActions = ({ isAuthenticated }: HeaderActionsProps) => {
  const pathname = usePathname();
  const [paletteOpen, setPaletteOpen] = useState(false);

  // ⌘K lives here, not in the dialog: the dialog is unmounted when closed, so a
  // shortcut bound inside it could only ever close an already-open palette.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setPaletteOpen((current) => !current);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  const isActiveRoute = (href: string): boolean =>
    href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);

  // 36px is the visual size; the 44px touch floor is carried by an overhanging
  // `::after` so the header row keeps its uniform height (the same technique the
  // page-header action slot uses).
  const iconClass = (href: string): string =>
    `relative flex size-9 items-center justify-center rounded-pill border transition-colors after:absolute after:-inset-1 after:content-[''] ${
      isActiveRoute(href)
        ? 'border-accent-ink bg-accent-bright/15 text-accent-ink'
        : 'border-line text-ink-muted hover:border-accent-ink hover:text-ink'
    }`;

  return (
    <div className="flex items-center gap-2">
      {isAuthenticated ? (
        <>
          <SearchPaletteTrigger onOpen={() => setPaletteOpen(true)} />
          <Link
            href="/notifications"
            aria-label="Notifications"
            title="Notifications"
            aria-current={isActiveRoute('/notifications') ? 'page' : undefined}
            className={iconClass('/notifications')}
          >
            <IconBell size={16} />
          </Link>
          <Link
            href="/settings/profile"
            aria-label="Profile settings"
            title="Profile settings"
            aria-current={isActiveRoute('/settings/profile') ? 'page' : undefined}
            className={iconClass('/settings/profile')}
          >
            <IconUser size={16} />
          </Link>
        </>
      ) : (
        <Link
          href="/login"
          className="apple-pill-btn border border-accent-ink bg-accent-bright/15 px-4 py-2 text-xs font-bold text-accent-tint hover:bg-accent-bright/25"
        >
          Sign in
        </Link>
      )}

      <SearchCommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
    </div>
  );
};
