import type { ReactNode } from 'react';

/**
 * `default` is every route. `hero` is the dashboard only — the one screen that
 * earned a display headline. There is deliberately no third option: five sizes
 * for one rank is what `PageShell` exists to end.
 */
export type PageShellVariant = 'default' | 'hero';

/**
 * `default` caps prose at a readable measure. `wide` is for pages that are
 * mostly a grid (library, dashboard) and should use the layout's full width.
 */
export type PageShellWidth = 'default' | 'wide';

export type PageShellBack = {
  href: string;
  /** Must name the real destination — "Back to the show", never a default. */
  label: string;
};

export type PageShellProps = {
  title: string;
  children: ReactNode;
  /** One line above the title. Rendered as `text-micro` with label tracking. */
  eyebrow?: string;
  /** One line below the title, capped at a readable measure. */
  description?: string;
  /** Declarative back link. Omit it when the page has no obvious parent. */
  back?: PageShellBack;
  /** Right-aligned controls on desktop, stacked under the title on mobile. */
  actions?: ReactNode;
  variant?: PageShellVariant;
  width?: PageShellWidth;
};
