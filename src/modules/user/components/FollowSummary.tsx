import Link from 'next/link';
import { IconArrowUpRight } from '@tabler/icons-react';
import { FOLLOW_SUMMARY_ROWS } from '@/modules/user/constants';
import type { FollowSummaryProps } from '@/modules/user/types/followSummary';

/**
 * Your own followers/following counts, with the way through to the lists that
 * live on the public profile. Counts only: the lists themselves stay in one
 * place so the two surfaces cannot disagree about who is in them.
 *
 * Two rows on one hairline-divided plate, not two nested cards inside a card —
 * the numbers are the content, so the box around them should be quiet.
 */
export const FollowSummary = ({ username, counts }: FollowSummaryProps) => {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {FOLLOW_SUMMARY_ROWS.map((row) => {
        const Icon = row.icon;
        const count = counts[row.id];
        const body = (
          <>
            <span className="flex min-w-0 items-center gap-2 text-xs font-semibold text-ink-secondary">
              <Icon size={14} className="shrink-0 text-accent-ink" aria-hidden />
              {row.label}
            </span>
            <span className="flex shrink-0 items-center gap-1.5">
              <span className="text-base font-bold text-ink tabular-nums">{count}</span>
              {username && <IconArrowUpRight size={12} className="text-ink-muted" aria-hidden />}
            </span>
          </>
        );

        return username ? (
          <Link
            key={row.id}
            href={`/user/${username}#${row.id}`}
            aria-label={`${count} ${row.label.toLowerCase()} — open the list on your profile`}
            className="flex min-h-14 items-center justify-between gap-3 rounded-card border border-line bg-surface px-3.5 py-2.5 transition-colors hover:border-line-control hover:bg-surface-raised"
          >
            {body}
          </Link>
        ) : (
          <div
            key={row.id}
            className="flex min-h-14 items-center justify-between gap-3 rounded-card border border-line bg-surface px-3.5 py-2.5"
          >
            {body}
          </div>
        );
      })}
    </div>
  );
};
