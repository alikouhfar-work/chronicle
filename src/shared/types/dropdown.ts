import type { ComponentType, ReactNode } from 'react';

/** One row in a dropdown menu. */
export type DropdownItem = {
  id: string;
  label: string;
  icon?: ComponentType<{ size?: number | string; className?: string }>;
  onSelect: () => void;
  tone?: 'default' | 'danger';
  disabled?: boolean;
};

/**
 * The row component's props.
 *
 * `children` is the label rather than `DropdownItem`'s `label: string`, so a row can
 * render a pending word ("Marking every episode…") instead of a plain string.
 */
export type DropdownItemProps = {
  icon?: DropdownItem['icon'];
  tone?: 'default' | 'danger';
  disabled?: boolean;
  onSelect: () => void;
  children: ReactNode;
};

/**
 * A menu anchored under its trigger.
 *
 * The trigger is a node, not a fixed icon: the same menu serves a 32px icon button
 * in a page header and a labelled control in a toolbar. The caller owns what the
 * trigger looks like; the menu owns the panel, the rows, the keyboard and the
 * dismissal, because those are the parts that were being re-implemented per surface.
 */
export type DropdownProps = {
  /** Accessible name for the menu itself. */
  label: string;
  /** The visible content of the trigger button. */
  trigger: ReactNode;
  /** The trigger's accessible name, when `trigger` is an icon. */
  triggerLabel: string;
  /** Rows to render; `children` adds custom rows after them. */
  items?: readonly DropdownItem[];
  /** Custom menu content, for rows that are not plain items (a share control). */
  children?: ReactNode;
  /** Which edge of the trigger the panel aligns to. */
  align?: 'start' | 'end';
  /** Extra classes for the trigger button. */
  triggerClassName?: string;
  /** Extra classes for the panel. */
  className?: string;
};
