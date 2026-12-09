import { Avatar } from '@/shared/ui/Avatar';
import { VISIBILITY_COPY } from '@/features/user/constants';
import { formatJoinedLabel } from '@/features/user/lib/formatJoinedLabel';
import type { ProfileSettingsMastheadProps } from '@/features/user/types/profileSettings';

/**
 * The Document masthead: who these settings belong to, and the four figures that
 * summarise the account.
 *
 * The "Document" direction puts identity in a single band above the numbered rows
 * rather than in a card beside them — the settings below are a list of decisions
 * about one account, so the account states itself once, in the reading path, and
 * then gets out of the way. The four numbers are the same ones the profile rail
 * shows, in the same order, so the two surfaces cannot report different figures.
 *
 * Sized from the sheet: a 56px portrait, an 18px name over an 11px meta line, and
 * a right-aligned row of 13px figures over 10px labels with a 20px gutter. The
 * portrait action sits under the meta line, beside the image it changes, so the
 * page keeps exactly one portrait.
 */
export const ProfileSettingsMasthead = ({
  displayName,
  username,
  image,
  visibility,
  createdAt,
  figures,
  avatarAction,
}: ProfileSettingsMastheadProps) => (
  // A grid, not `flex-wrap`: wrapping let the meta block take the row from the
  // name at 390, so a long display name truncated while the avatar sat alone. Two
  // columns hold portrait + copy together at every width, and the figures take
  // their own full-width row below `sm`.
  <section className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-3 pb-5 sm:flex sm:flex-wrap">
    <Avatar name={displayName} image={image} hero px={56} />

    <div className="min-w-0 flex-1">
      <p className="truncate text-lg font-extrabold tracking-compact text-ink">{displayName}</p>
      <p className="mt-0.5 text-micro text-ink-muted">
        {username ? (
          <>
            <span className="font-semibold text-ink-secondary">@{username}</span>
            <span aria-hidden className="px-1.5 text-ink-subtle">
              ·
            </span>
            <span>{VISIBILITY_COPY[visibility].short}</span>
          </>
        ) : (
          <span>No public handle yet</span>
        )}
        <span aria-hidden className="px-1.5 text-ink-subtle">
          ·
        </span>
        <span>Joined {formatJoinedLabel(createdAt)}</span>
      </p>
      {avatarAction ? <div className="mt-2">{avatarAction}</div> : null}
    </div>

    <dl className="col-span-2 grid grid-cols-2 gap-x-5 gap-y-1.5 min-[420px]:grid-cols-4 sm:col-span-1 sm:flex sm:flex-wrap sm:items-center">
      {figures.map((figure) => (
        <div key={figure.label} className="flex items-baseline gap-1.5">
          <dt className="sr-only">{figure.label}</dt>
          <dd className="text-sm font-extrabold text-ink tabular-nums">{figure.value}</dd>
          <span aria-hidden className="text-micro text-ink-subtle">
            {figure.label}
          </span>
        </div>
      ))}
    </dl>
  </section>
);
