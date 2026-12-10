import { clsx } from 'clsx';
import type { TabDecorationProps } from '@/shared/types/tabDecoration';

/**
 * The tab's visible label: the optional tone dot, then the icon (a component or an
 * already-rendered node), the word, and the counter.
 *
 * Shared by `Tabs` and `TabNav` so a strip of buttons and a strip of links cannot
 * drift, and kept out of `Tabs.tsx` so that file holds only the strip (Article VI.1).
 */
export const TabDecoration = <T extends string>({ item, isActive }: TabDecorationProps<T>) => {
  const Icon = item.icon;
  const iconInk = isActive ? 'text-accent-ink' : 'text-ink-subtle';

  return (
    <>
      {item.dotClassName ? (
        <span aria-hidden className={clsx('size-1.5 shrink-0 rounded-pill', item.dotClassName)} />
      ) : null}
      {item.iconNode ? (
        <span className={clsx('inline-flex shrink-0', iconInk)}>{item.iconNode}</span>
      ) : Icon ? (
        <Icon size={14} className={iconInk} />
      ) : null}
      {item.label}
      {typeof item.count === 'number' ? (
        <span
          className={clsx(
            'rounded-xs px-1.5 py-0.5 text-micro font-bold tabular-nums',
            isActive ? 'bg-accent-soft text-accent-ink' : 'bg-surface-soft text-ink-muted',
          )}
        >
          {item.count}
        </span>
      ) : null}
    </>
  );
};
