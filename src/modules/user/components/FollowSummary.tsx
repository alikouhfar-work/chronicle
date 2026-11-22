import Link from 'next/link';
import { IconArrowUpRight, IconUsers } from '@tabler/icons-react';
import { FOLLOW_SUMMARY_ROWS } from '@/modules/user/constants';
import type { FollowSummaryProps } from '@/modules/user/types/followSummary';

/**
 * Your own followers/following counts, with the way through to the lists that
 * live on the public profile. Counts only: the lists themselves stay in one
 * place so the two surfaces cannot disagree about who is in them.
 */
export const FollowSummary = ({ username, counts }: FollowSummaryProps) => {
  return (
    <section
      className="glass-card space-y-4 rounded-card border-line p-6"
      aria-label="Your followers and following"
    >
      <div className="flex items-center gap-2 text-sm font-semibold text-ink">
        <IconUsers size={16} className="text-accent-ink" />
        Followers &amp; following
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        {FOLLOW_SUMMARY_ROWS.map((row) => {
          const Icon = row.icon;
          const count = counts[row.id];
          const body = (
            <>
              <span className="flex min-w-0 items-center gap-2 text-xs font-semibold text-ink-secondary">
                <Icon size={14} className="shrink-0 text-accent-ink" />
                {row.label}
              </span>
              <span className="flex shrink-0 items-center gap-1.5">
                <span className="text-sm font-bold text-ink">{count}</span>
                {username && <IconArrowUpRight size={12} className="text-ink-muted" />}
              </span>
            </>
          );

          return username ? (
            <Link
              key={row.id}
              href={`/u/${username}#${row.id}`}
              aria-label={`${count} ${row.label.toLowerCase()} — open the list on your profile`}
              className="glass-card glass-card-interactive flex items-center justify-between gap-3 rounded-card border border-line p-3"
            >
              {body}
            </Link>
          ) : (
            <div
              key={row.id}
              className="flex items-center justify-between gap-3 rounded-card border border-line bg-surface-soft p-3"
            >
              {body}
            </div>
          );
        })}
      </div>

      <p className="text-xs text-ink-muted">
        {username
          ? 'Both lists are public on your profile, where you can see and open every account.'
          : 'Set a public handle above to open your followers and following on your profile.'}
      </p>
    </section>
  );
};
