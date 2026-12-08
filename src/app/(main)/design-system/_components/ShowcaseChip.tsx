import type { ReactNode } from 'react';
import { clsx } from 'clsx';
import type { StatusTone } from '@/app/(main)/design-system/types';

/**
 * The status chip recipe from `docs/design-system.md` §1: a soft fill, a
 * `/30` boundary and the status ink — plus a dot, because "never colour alone"
 * means a chip whose only difference is hue is a defect.
 */
const TONE: Record<StatusTone, { frame: string; dot: string }> = {
  success: { frame: 'border-success/30 bg-success-soft text-success', dot: 'bg-success' },
  warning: { frame: 'border-warning/30 bg-warning-soft text-warning', dot: 'bg-warning' },
  danger: { frame: 'border-danger/30 bg-danger-soft text-danger', dot: 'bg-danger' },
  info: { frame: 'border-info/30 bg-info-soft text-info', dot: 'bg-info' },
  accent: { frame: 'border-accent-line bg-accent-soft text-accent-tint', dot: 'bg-accent-strong' },
  neutral: { frame: 'border-line bg-surface-soft text-ink-secondary', dot: 'bg-ink-subtle' },
};

export const ShowcaseChip = ({
  tone,
  children,
}: {
  tone: StatusTone;
  children: ReactNode;
}) => (
  <span
    className={clsx(
      'inline-flex items-center gap-1.5 rounded-pill border px-2.5 py-1 text-micro font-semibold',
      TONE[tone].frame,
    )}
  >
    <span aria-hidden className={clsx('size-1.5 rounded-pill', TONE[tone].dot)} />
    {children}
  </span>
);
