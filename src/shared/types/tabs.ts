import type { ComponentType, ReactNode } from 'react';

/** The one tab shape: an id, its visible label, and the optional decorations. */
export type TabItem<T extends string = string> = {
  id: T;
  label: ReactNode;
  icon?: ComponentType<{ size?: number | string; className?: string }>;
  /** A count known at render time, so a tab can label itself before the read. */
  count?: number;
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
  className?: string;
};
