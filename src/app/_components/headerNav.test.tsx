import { describe, expect, it, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { HeaderNav } from './HeaderNav';
import { navigation } from '@/shared/lib/navigation';

/**
 * Regression: the Dashboard tab span forever on `/user/[username]`.
 *
 * The nav used to store `{ href, from }` on click and clear it only by comparing
 * `from` against the live pathname, so the flag was never actually reset. Go
 * Dashboard → profile → back, and the profile's pathname matched the stale `from`
 * again: a permanent spinner on a tab you were not navigating to.
 *
 * `useLinkStatus` reports a per-link pending state that the router clears on its
 * own, so these tests pin "a tab is pending only while its own navigation runs".
 */

const pathname = { current: '/library' };
const pending = { current: false };

vi.mock('next/navigation', () => ({
  usePathname: () => pathname.current,
}));

vi.mock('next/link', () => ({
  default: ({ children, href, ...rest }: { children: React.ReactNode; href: string }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
  useLinkStatus: () => ({ pending: pending.current }),
}));

const navLink = (title: string) => screen.getByText(title).closest('a');

describe('HeaderNav', () => {
  beforeEach(() => {
    pathname.current = '/library';
    pending.current = false;
  });

  it('renders every navigation item', () => {
    render(<HeaderNav />);

    // Derived from the nav source, not a literal list: this test asserted
    // "Discover" long after that tab had been removed, so it kept passing a
    // description of a nav that no longer existed.
    expect(navigation.length).toBeGreaterThan(0);
    for (const item of navigation) {
      expect(screen.getByText(item.title)).toBeTruthy();
    }
  });

  it('marks the current section as the active page', () => {
    render(<HeaderNav />);

    expect(navLink('Library')?.getAttribute('aria-current')).toBe('page');
    expect(navLink('Dashboard')?.getAttribute('aria-current')).toBeNull();
  });

  it('treats a nested route as its parent tab', () => {
    pathname.current = '/library/tv/123';
    render(<HeaderNav />);

    expect(navLink('Library')?.getAttribute('aria-current')).toBe('page');
  });

  it('keeps Dashboard inactive on the profile route', () => {
    // The exact case that used to spin: a non-tab route must not activate the
    // dashboard tab, and no tab is pending because nothing is navigating.
    pathname.current = '/user/demo';
    render(<HeaderNav />);

    expect(navLink('Dashboard')?.getAttribute('aria-current')).toBeNull();
    expect(navLink('Dashboard')?.getAttribute('aria-busy')).toBe('false');
    expect(document.querySelector('.animate-spin')).toBeNull();
  });

  it('shows a spinner only on the link that is actually pending', () => {
    pending.current = true;
    render(<HeaderNav />);

    // Every tab reads the same mocked hook here, so this asserts the wiring:
    // a pending link renders a spinner and marks itself busy.
    for (const item of navigation) {
      expect(navLink(item.title)?.getAttribute('aria-busy')).toBe('true');
      expect(navLink(item.title)?.querySelector('.animate-spin')).toBeTruthy();
    }
  });

  it('drops the spinner once the navigation settles', () => {
    pending.current = true;
    const { rerender } = render(<HeaderNav />);

    expect(document.querySelector('.animate-spin')).toBeTruthy();

    pending.current = false;
    rerender(<HeaderNav />);

    expect(document.querySelector('.animate-spin')).toBeNull();
    expect(navLink('Dashboard')?.getAttribute('aria-busy')).toBe('false');
  });

  it('does not resurrect a spinner when you navigate back to where you clicked from', () => {
    // The original bug, replayed step for step: click a tab from route A, land on
    // route B, go back to A. The old implementation kept { href: B, from: A } in
    // state, so returning to A made the B tab match again and spin indefinitely.
    pathname.current = '/user/demo';
    const { rerender, unmount } = render(<HeaderNav />);

    fireEvent.click(navLink('Dashboard') as HTMLElement);

    // The router starts navigating: the Dashboard link is pending.
    pending.current = true;
    rerender(<HeaderNav />);
    expect(navLink('Dashboard')?.getAttribute('aria-busy')).toBe('true');

    // Navigation lands on the dashboard; the router clears pending on its own.
    pathname.current = '/';
    pending.current = false;
    rerender(<HeaderNav />);

    // Back to the profile page, exactly where the click originated.
    pathname.current = '/user/demo';
    rerender(<HeaderNav />);

    expect(navLink('Dashboard')?.getAttribute('aria-busy')).toBe('false');
    expect(navLink('Dashboard')?.getAttribute('aria-current')).toBeNull();
    expect(document.querySelector('.animate-spin')).toBeNull();

    // And it stays clean across an unmount/remount of the header, which is what a
    // hard navigation to the profile page does.
    unmount();
    render(<HeaderNav />);
    expect(document.querySelector('.animate-spin')).toBeNull();
  });
});
