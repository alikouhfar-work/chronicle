import { countHeadings } from '@/shared/lib/countHeadings';
import type { HeadingGuardProps } from '@/shared/types/headingGuard';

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
export const HeadingGuard = ({ children, owns }: HeadingGuardProps) => {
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
