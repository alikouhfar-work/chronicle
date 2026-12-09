import type { ComponentType, ReactNode } from 'react';

/** One choice in a status control: what it is called and how it is drawn. */
export type StatusChangeOption<T extends string = string> = {
  id: T;
  label: ReactNode;
  icon?: ComponentType<{ size?: number | string; className?: string }>;
  /** A tone dot, so the control and the filter it mirrors agree on colour. */
  dotClassName?: string;
};

/**
 * A row of states where exactly one is current — the tracking status, not a menu.
 *
 * The control is the design system's segmented bar: a hairline frame at
 * `rounded-control` with rectangular segments at `rounded-xs`. It is deliberately
 * not a pill row; a pill makes four states look like four unrelated buttons.
 */
export type StatusChangeProps<T extends string = string> = {
  options: readonly StatusChangeOption<T>[];
  /** The current state; `null` when the item is not tracked yet. */
  value: T | null | undefined;
  onChange: (id: T) => void;
  ariaLabel: string;
  /** States that are derived elsewhere and cannot be chosen by hand. */
  disabledIds?: readonly T[];
  /** The option whose change is in flight; shows the spinner in that segment. */
  pendingId?: T | null;
  /** The whole control is locked (e.g. while another change runs). */
  disabled?: boolean;
  className?: string;
};
