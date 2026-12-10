import { clsx } from 'clsx';

/**
 * The one tab label, shared by the stateful strip and the link strip, so the two
 * cannot drift: a 2px rule under the active word, a 14px icon, a rectangular
 * counter at `rounded-xs`.
 *
 * The rule is the active indicator, and it is the only edge a tab has: the shared
 * button's 1px box is removed on the top and both sides, so the strip's own hairline
 * and this rule are all that is drawn.
 */
export const tabClass = (isActive: boolean): string =>
  clsx(
    '-mb-px inline-flex min-h-11 cursor-pointer items-center gap-1.5 border-b-2 px-0.5 text-xs transition-colors motion-reduce:transition-none',
    isActive
      ? 'border-accent-strong font-bold text-ink'
      : 'border-transparent font-semibold text-ink-muted hover:border-line-strong hover:text-ink-secondary',
  );
