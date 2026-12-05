import type { ReactNode } from 'react';

/**
 * One decision on the settings page: a number, a claim, and its control.
 *
 * The card is deliberately not a `fieldset` with a nested panel — that was the
 * old page's shape, and it produced a heading, a field label and a helper line all
 * saying the same thing. Here the heading is the only label, and whatever the
 * control needs to explain lives once, under the heading.
 */
export type ProfileSettingsCardProps = {
  /** Anchor target, and the number the index links to. */
  id: string;
  index: string;
  title: string;
  description: ReactNode;
  /** Right-hand status, e.g. "Saves instantly". */
  aside?: ReactNode;
  children: ReactNode;
};

/**
 * The sticky section index. Four rows, because the page has four decisions —
 * more than that and the index becomes a menu for its own sake.
 */
export type ProfileSettingsIndexEntry = {
  id: string;
  index: string;
  label: string;
  active?: boolean;
};
