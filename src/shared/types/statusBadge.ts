import type { ReactNode } from 'react';

/** The only status palette the product has: six roles, one class map. */
export type StatusTone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'info';

export type StatusBadgeProps = {
  tone?: StatusTone;
  children: ReactNode;
  /** The dot is on by default: status is never colour alone. */
  dot?: boolean;
  className?: string;
};
