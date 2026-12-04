'use client';

import type { ReactNode } from 'react';
import { BackButton } from '@/shared/ui/BackButton';
import { countHeadings } from '@/shared/lib/countHeadings';
import type { PageShellProps } from '@/shared/types/pageShell';

/**
 * The page shell. Every route in the app renders through this, which is the whole
 * point: before it existed, twelve pages each chose their own title element, title
 * size, vertical rhythm, reading width and back-link rule.
 *
 * What it owns, so pages cannot:
 *   - the page's only `h1` (properties are enforced by `assertSingleHeading`)
 *   - the title scale: `default` → 24/30px, `hero` → 36/48px
 *   - the vertical rhythm: one stack, 24px mobile / 32px desktop
 *   - the entry transition: `animate-fade-in` lives here, so the timing cannot
 *     drift page by page
 *
 * It does NOT own the horizontal padding of the app frame — that is
 * `(main)/layout.tsx`, declared once, and a page adding its own `px-*` would
 * double-pad and desynchronise from the header.
 *
 * It does own the reading measure: `width="default"` caps the column at
 * `max-w-4xl` **and centres it** with `mx-auto`, because a capped block without
 * centring hugs the left edge of the 7xl frame instead of reading as a column.
 * `width="wide"` spans the frame and is deliberately not centred.
 */
/**
 * `ownsHeading` exists for exactly one route. The dashboard's hero is a composed
 * panel — artwork, headline and figures in one surface — so its `h1` has to live
 * inside that composition rather than above it.
 *
 * The guard cannot verify the *present* half of that promise: `countHeadings`
 * walks host elements only, so a heading rendered by a child component is
 * invisible to it. Asserting here would throw on every correct page (the hero is
 * a component). That assertion belongs to `src/pageContract.test.ts`, which
 * resolves rendered components transitively and has a negative control proving it
 * fails when the hero's `h1` is demoted. What this guard still enforces at runtime
 * is the half it *can* see: a non-owning body must contain no `h1` at all.
 */
const HeadingGuard = ({ children, owns }: { children: ReactNode; owns: boolean }) => {
  // Enforced unconditionally, not just in development: a second `h1` is a
  // document-structure bug, and a guard that only runs in one environment is a
  // guard that ships the defect from the other one.
  if (!owns && countHeadings(children) > 0) {
    throw new Error(
      'PageShell renders the page h1 — page content must not contain one. ' +
        'Demote it to h2 (a section) or use the title prop.',
    );
  }

  return <>{children}</>;
};

export const PageShell = ({
  title,
  children,
  eyebrow,
  description,
  back,
  actions,
  width = 'default',
  ownsHeading = false,
}: PageShellProps) => {
  // `title` stays required from every route even when the body owns the heading:
  // it is the document title the route reads for `generateMetadata`, and an owning
  // body has no title block to take it from.
  const hasHeader = !ownsHeading && Boolean(eyebrow || title || description || actions);

  return (
    <article
      className={`animate-fade-in space-y-6 font-sans md:space-y-8 ${
        width === 'wide' ? 'w-full' : 'mx-auto w-full max-w-4xl'
      }`}
    >
      {back && <BackButton href={back.href} label={back.label} />}

      {hasHeader && (
        <header className="space-y-2">
          {eyebrow && (
            <p className="text-micro font-semibold tracking-label text-accent-ink uppercase">
              {eyebrow}
            </p>
          )}

          <div className="flex items-center justify-between gap-3 sm:gap-6">
            <h1 className="page-title min-w-0">{title}</h1>
            {actions && (
              <div className="action-slot flex h-7 shrink-0 items-center gap-2 sm:h-[35px]">
                {actions}
              </div>
            )}
          </div>

          {description && (
            <p className="max-w-[68ch] text-sm leading-relaxed text-ink-muted">{description}</p>
          )}
        </header>
      )}

      <HeadingGuard owns={ownsHeading}>{children}</HeadingGuard>
    </article>
  );
};
