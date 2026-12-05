import Link from 'next/link';
import { IconArrowUpRight } from '@tabler/icons-react';
import { AvatarStack } from '@/features/user/components/AvatarStack';
import type { ProfileSettingsGraphProps } from '@/features/user/types/profileSettings';

/**
 * Your two follow lists, as ways through to the pages that hold them.
 *
 * The sheet's row leads with a 32px number, then a two-line label (the name over
 * what that list means), then the most recent faces and an arrow. The number
 * leads because the count is the card's subject; the hint under the label is what
 * stops the row reading as a bare "Followers 3" with nothing to explain it.
 *
 * Counts only, on purpose: the lists themselves live in one place each, so the
 * settings page cannot disagree with the profile about who is in them. An account
 * without a handle has no public profile to open, so the row stays a plain count
 * and the note says why.
 */
export const ProfileSettingsGraph = ({ rows, hasHandle, preview }: ProfileSettingsGraphProps) => (
  <div>
    <div className="grid gap-2">
      {rows.map((row) => {
        const faces = row.id === 'followers' ? preview.followers : preview.following;

        const body = (
          <>
            <span className="min-w-[32px] text-lg font-extrabold text-ink tabular-nums">
              {row.count}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-micro font-bold text-ink-secondary">{row.label}</span>
              <span className="mt-px block text-micro text-ink-subtle">{row.hint}</span>
            </span>
            <AvatarStack people={faces} />
            {row.href && (
              <IconArrowUpRight size={13} className="shrink-0 text-ink-subtle" aria-hidden />
            )}
          </>
        );

        const className =
          'flex min-h-[54px] items-center gap-3 rounded-control border border-line bg-surface-soft px-[14px] py-2 transition-colors';

        return row.href ? (
          <Link
            key={row.id}
            href={row.href}
            aria-label={`${row.count} ${row.label.toLowerCase()} — ${row.hint}`}
            className={`${className} hover:border-line-control hover:bg-surface-raised`}
          >
            {body}
          </Link>
        ) : (
          <div key={row.id} className={className}>
            {body}
          </div>
        );
      })}
    </div>

    {!hasHandle && (
      <p className="mt-2 text-micro leading-[1.6] text-ink-subtle">
        Set a handle above to give these lists a public page.
      </p>
    )}
  </div>
);
