import { clsx } from 'clsx';
import { STATUS_TONE_STYLES } from '@/shared/constants/statusBadge';
import type { StatusBadgeProps } from '@/shared/types/statusBadge';

/**
 * The shared status label: a soft fill, a boundary, the status ink and a dot, at
 * the micro rank. Rectangular (`rounded-xs`) on purpose — the product reserves
 * `rounded-pill` for avatars and counters, and a status drawn as a pill reads as a
 * button.
 *
 * Never colour alone: the dot ships by default, and callers pass a word
 * ("Completed", "Dropped") rather than relying on the hue.
 */
export const StatusBadge = ({
  tone = 'neutral',
  children,
  dot = true,
  className,
}: StatusBadgeProps) => {
  const styles = STATUS_TONE_STYLES[tone];

  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 rounded-xs border px-2 py-0.5 text-micro font-semibold whitespace-nowrap',
        styles.frame,
        className,
      )}
    >
      {dot ? <span aria-hidden className={clsx('size-1.5 shrink-0 rounded-pill', styles.dot)} /> : null}
      {children}
    </span>
  );
};
