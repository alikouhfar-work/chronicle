import Link from 'next/link';
import {
  IconArrowRight,
  IconBookmark,
  IconCalendarPlus,
  IconClock,
  IconPlayerPlay,
} from '@tabler/icons-react';
import { MediaPosterImage } from '@/shared/ui/MediaPosterImage';
import { formatMinutes } from '@/shared/lib/formatMinutes';
import { formatAbsoluteDay } from '@/modules/user/lib/profileActivity';
import type { ProfileSpotlightProps } from '@/modules/user/types/profileSpotlight';

const year = (value: number | null): string | null => (value === null ? null : String(value));

/**
 * "Currently watching": the profile's present tense.
 *
 * It is deliberately tall. On the first pass this was a 200px strip that read as
 * a badge; the point of the section is to answer *what are they watching right
 * now* before the archive, so it gets a backdrop, a display-size title and room
 * for the two facts that qualify it.
 *
 * The title is a poster *and* a backdrop, which is why the scrim is a real layer
 * rather than a tint: an arbitrary still can be any brightness, and the text has
 * to hold its ratio over all of them. Nothing here is clickable except the two
 * explicit controls — a whole-card link would swallow the buttons.
 */
export const ProfileSpotlight = ({ spotlight, isOwner = false }: ProfileSpotlightProps) => {
  if (!spotlight) {
    return (
      <section
        aria-labelledby="profile-spotlight-heading"
        className="relative isolate flex min-h-52 flex-col justify-end overflow-hidden rounded-card border border-line bg-surface-sunken"
      >
        <div className="ambient-glow pointer-events-none absolute inset-0" aria-hidden />
        <div className="relative z-10 space-y-2 p-6 sm:p-8">
          <p className="flex items-center gap-2 text-micro font-semibold tracking-label text-accent-ink uppercase">
            <IconPlayerPlay size={12} aria-hidden />
            Nothing in progress
          </p>
          <h2
            id="profile-spotlight-heading"
            className="font-display text-2xl leading-tight font-extrabold tracking-display text-ink sm:text-3xl"
          >
            Between titles right now
          </h2>
          <p className="max-w-md text-xs leading-relaxed text-ink-muted">
            A title marked <span className="font-semibold text-ink-secondary">Watching</span> appears
            here, so anyone opening this profile sees what is actually on the go.
          </p>
        </div>
      </section>
    );
  }

  const meta =
    spotlight.kind === 'movie'
      ? [year(spotlight.year), 'Film', 'In progress'].filter(Boolean).join(' · ')
      : [year(spotlight.year), 'Series', 'In progress'].filter(Boolean).join(' · ');

  return (
    <section
      aria-labelledby="profile-spotlight-heading"
      className="relative isolate flex min-h-[340px] items-end overflow-hidden rounded-card border border-line bg-surface-sunken"
    >
      <div className="absolute inset-0" aria-hidden>
        <MediaPosterImage
          title={spotlight.title}
          path={spotlight.posterPath}
          alt=""
          size="w780"
          sizes="(max-width: 1024px) 100vw, 60vw"
          className="object-cover object-[center_24%] opacity-60"
        />
      </div>
      {/* Bottom ramp into the substrate: the caption never sits on raw artwork. */}
      <div
        aria-hidden
        className="absolute inset-0 bg-linear-to-t from-surface-sunken from-4% via-surface-sunken/55 via-42% to-transparent to-72%"
      />

      <div className="relative z-10 w-full space-y-[9px] px-[30px] pt-7 pb-[26px]">
        <p className="flex items-center gap-2 text-micro font-bold tracking-label text-accent-ink uppercase">
          <IconPlayerPlay size={12} aria-hidden />
          Currently watching
        </p>

        <h2
          id="profile-spotlight-heading"
          className="max-w-2xl font-display text-4xl leading-[1.04] font-extrabold tracking-display text-ink text-balance"
        >
          {spotlight.title}
        </h2>

        <p className="!mt-[7px] text-xs text-ink-muted">{meta}</p>

        <div className="!mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-2">
          <span className="flex items-center gap-[5px] text-micro text-ink-subtle">
            <IconCalendarPlus size={12} aria-hidden />
            Added {formatAbsoluteDay(spotlight.addedAt)}
          </span>
          {spotlight.kind === 'movie' ? (
            <span className="flex items-center gap-[5px] text-micro text-ink-subtle">
              <IconClock size={12} aria-hidden />
              {spotlight.runtime ? `${formatMinutes(spotlight.runtime)} runtime` : 'Runtime unknown'}
            </span>
          ) : (
            <span className="flex items-center gap-[5px] text-micro text-ink-subtle tabular-nums">
              <IconClock size={12} aria-hidden />
              {spotlight.watchedEpisodes} of {spotlight.totalEpisodes} episodes
            </span>
          )}
        </div>

        <div className="!mt-[18px] flex flex-wrap items-center gap-2">
          <Link
            href={`/library/${spotlight.kind === 'movie' ? 'movie' : 'tv'}/${spotlight.tmdbId}`}
            className="inline-flex h-8 items-center gap-1.5 rounded-control bg-accent px-3 text-micro font-bold text-on-accent shadow-glow transition-colors hover:bg-accent-bright"
          >
            Open title
            <IconArrowRight size={13} aria-hidden />
          </Link>
          {isOwner ? (
            <Link
              href={`/library/${spotlight.kind === 'movie' ? 'movie' : 'tv'}/${spotlight.tmdbId}`}
              className="inline-flex h-8 items-center gap-1.5 rounded-control border border-line-control bg-surface-soft px-3 text-micro font-bold text-ink-secondary transition-colors hover:border-line-strong hover:text-ink"
            >
              <IconBookmark size={13} aria-hidden />
              Continue watching
            </Link>
          ) : null}
        </div>
      </div>
    </section>
  );
};
