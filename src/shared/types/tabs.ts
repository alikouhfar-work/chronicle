import type { ComponentType, ReactNode } from 'react';

/** The one tab shape: an id, its visible label, and the optional decorations. */
export type TabItem<T extends string = string> = {
  id: T;
  label: ReactNode;
  icon?: ComponentType<{ size?: number | string; className?: string }>;
  /**
   * An already-rendered glyph, for a caller that cannot pass a component
   * reference — a Server Component rendering `TabNav` directly. `TabDecoration`
   * colours it by wrapping it in the active/inactive ink class, so the glyph must
   * paint with `currentColor` (every Tabler icon does). Takes precedence over
   * `icon`; use one or the other.
   */
  iconNode?: ReactNode;
  /** A count known at render time, so a tab can label itself before the read. */
  count?: number;
  /** A tone dot drawn before the label, for a tab that filters by state. */
  dotClassName?: string;
  /** DOM id for the tab itself, when a panel names it via `aria-labelledby`. */
  domId?: string;
  /** The panel id this tab controls. */
  controls?: string;
};

export type TabsProps<T extends string = string> = {
  items: readonly TabItem<T>[];
  value: T;
  onChange: (id: T) => void;
  ariaLabel: string;
  /** The hairline under the row is on by default; a toolbar can turn it off. */
  bordered?: boolean;
  className?: string;
};

/** A tab that navigates: the same look, rendered as a link with `aria-current`. */
export type TabNavItem<T extends string = string> = TabItem<T> & {
  href: string;
};

export type TabNavProps<T extends string = string> = {
  items: readonly TabNavItem<T>[];
  activeId: T;
  ariaLabel: string;
  bordered?: boolean;
  className?: string;
};
