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
const HeadingGuard = ({ children }: { children: ReactNode }) => {
  // Enforced unconditionally, not just in development: a second `h1` is a
  // document-structure bug, and a guard that only runs in one environment is a
  // guard that ships the defect from the other one.
  if (countHeadings(children) > 0) {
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
  variant = 'default',
  width = 'default',
}: PageShellProps) => {
  const hasHeader = Boolean(eyebrow || title || description || actions);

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

          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
            <h1 className={`page-title min-w-0 ${variant === 'hero' ? 'page-title--hero' : ''}`}>
              {title}
            </h1>
            {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
          </div>

          {description && (
            <p className="max-w-[68ch] text-sm leading-relaxed text-ink-muted">{description}</p>
          )}
        </header>
      )}

      <HeadingGuard>{children}</HeadingGuard>
    </article>
  );
};
