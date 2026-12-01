import type { ReactNode } from 'react';

/**
 * Every route uses the same title rank. There used to be a second, `hero`, which
 * existed solely for the dashboard — but a hero that is the shell's title block
 * with a card beside it is still a title block. The dashboard now renders its own
 * composed hero (`DashboardHero`), which owns the page `h1`; see `ownsHeading`.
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
  width?: PageShellWidth;
  /**
   * The body renders the page `h1` itself. Exactly one route may do this — the
   * dashboard, whose hero is a composed panel rather than a title block. The
   * guard inverts rather than relaxing: a body that owns the heading must contain
   * one, and every other body must not. `title` is then the document title only.
   */
  ownsHeading?: boolean;
};
