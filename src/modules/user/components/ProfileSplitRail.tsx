import type { ReactNode } from 'react';

/**
 * The profile's two-column shape: 296px rail, 26px gap, measured from the
 * "Split rail" sheet.
 *
 * The rail is sticky rather than fixed: it scrolls with the page until it pins,
 * which means a short shelf never leaves a tall striped column of empty rail, and
 * a very long shelf never loses the identity. `items-start` is load-bearing —
 * `stretch` would make the rail as tall as the shelf and defeat the pin.
 *
 * Below `lg` the two columns stack in source order, so the rail opens the page on
 * a phone exactly as it does on a desktop. That also means the rail carries the
 * page's `h1` on mobile, where it is the first thing after the back link.
 */
export const ProfileSplitRail = ({
  rail,
  children,
}: {
  rail: ReactNode;
  children: ReactNode;
}) => (
  <div className="grid gap-6 lg:grid-cols-[296px_minmax(0,1fr)] lg:items-start lg:gap-[26px]">
    <aside className="lg:sticky lg:top-24">{rail}</aside>
    <div className="flex min-w-0 flex-col gap-7">{children}</div>
  </div>
);
