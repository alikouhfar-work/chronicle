'use client';

import {
  IconBookmark,
  IconCheck,
  IconDeviceTv,
  IconMovie,
  IconNotes,
  IconPlus,
  IconUser,
} from '@tabler/icons-react';
import type { PaletteEntryKind } from '@/features/search';
import type { SearchPaletteRowProps } from '@/app/_components/types/palette';
import { Button } from '@/shared/ui/Button';
import { MediaPosterImage } from '@/shared/ui/MediaPosterImage';
import { getMonogram } from '@/shared/lib/monogram';
import { getGradientForTitle } from '@/shared/lib/getGradientForTitle';

const ICON_BY_KIND: Record<PaletteEntryKind, typeof IconMovie> = {
  tracked: IconBookmark,
  catalogue: IconDeviceTv,
  person: IconUser,
  user: IconUser,
  destination: IconNotes,
};

/**
 * One palette row. A flat list row, not a card: the palette's job is scanning, and
 * a bordered card per result makes nine rows read as nine panels.
 *
 * Media rows carry artwork in a 2:3 tile. Two things make that honest rather than
 * decorative:
 *
 *  - the tile is exactly 2:3 with `object-cover`, so a poster crops instead of
 *    stretching. The earlier shape dropped it into the same 32px SQUARE the icons
 *    use, which had no `object-fit` and squashed a 2:3 poster to 1:1 — worse than no
 *    poster, because a distorted face pulls the eye off the title;
 *  - when the image does not arrive — and in Iran it often cannot, because
 *    `image.tmdb.org` is blocked — the tile keeps its 2:3 shape and shows the title's
 *    monogram over the deterministic gradient, so the row still reads as a title
 *    rather than as a hole.
 *
 * People and accounts keep a glyph: their artwork is 2:3 as well, but a 27px portrait
 * is smaller than the monogram it would replace, which reads better at this size.
 */
export const SearchPaletteRow = ({
  entry,
  active,
  onHover,
  onSelect,
  onAdd,
  adding,
  added,
}: SearchPaletteRowProps) => {
  const Icon = ICON_BY_KIND[entry.kind];
  const isMedia = entry.kind === 'tracked' || entry.kind === 'catalogue';

  return (
    <li
      id={`palette-row-${entry.id}`}
      role="option"
      aria-selected={active}
      onMouseMove={onHover}
      onClick={onSelect}
      /* One row height whether or not the row carries a poster: the 40.5px tick would
         otherwise make media rows taller than glyph rows, and a list with two rhythms
         reads as two lists. */
      className={`flex h-13 cursor-pointer items-center gap-3 rounded-xs border px-2.5 ${
        active ? 'border-accent-line bg-accent-soft' : 'border-transparent'
      }`}
    >
      {isMedia ? (
        <span
          className={`relative block aspect-2/3 w-[27px] shrink-0 overflow-hidden rounded-xs bg-linear-to-br ${getGradientForTitle(
            entry.title,
          )}`}
        >
          {entry.posterPath && (
            <MediaPosterImage
              title={entry.title}
              path={entry.posterPath}
              alt=""
              size="w185"
              sizes="27px"
              className="object-cover"
            />
          )}
          {/* Always drawn, under the image: the monogram is what remains when the
              CDN is unreachable, which for this user is the normal case rather than
              the exception. */}
          <span
            aria-hidden="true"
            className="absolute inset-0 grid place-items-center text-micro font-bold text-white/85"
          >
            {getMonogram(entry.title)}
          </span>
        </span>
      ) : (
        <span
          className={`grid size-8 shrink-0 place-items-center overflow-hidden rounded-xs ${
            active ? 'bg-accent-soft text-accent-ink' : 'bg-surface-soft text-ink-muted'
          }`}
        >
          <Icon size={14} aria-hidden />
        </span>
      )}

      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold tracking-tight text-ink">
          {entry.title}
        </span>
        <span className="block truncate text-micro text-ink-subtle">{entry.meta}</span>
      </span>

      <span className="flex shrink-0 items-center gap-2">
        {entry.kind === 'catalogue' &&
          (added ? (
            <span className="inline-flex items-center gap-1 rounded-pill border border-line bg-surface-soft px-1.5 py-px text-micro font-semibold text-ink-muted">
              <IconCheck size={10} aria-hidden />
              Added
            </span>
          ) : (
            /* A real control, not a badge: it used to be a `<span>`, so the click
               fell through to the row and navigated to a details page the title was
               not in yet. `tabIndex={-1}` keeps the dialog's single tab stop intact —
               the row itself is reached with the arrow keys. */
            <Button
              type="button"
              variant="soft"
              tone="accent"
              size="sm"
              tabIndex={-1}
              onClick={(event) => {
                event.stopPropagation();
                onAdd();
              }}
              disabled={adding}
              loading={adding}
              aria-label={`Add ${entry.title} to your library`}
              title="Add to your library"
              icon={<IconPlus size={10} strokeWidth={2.6} aria-hidden />}
              className="min-h-0 gap-1 px-1.5 py-px text-micro"
            >
              {adding ? 'Adding…' : 'Add'}
            </Button>
          ))}
        {entry.kind === 'tracked' && (
          <span className="rounded-pill border border-line bg-surface-soft px-1.5 py-px text-micro font-semibold text-ink-muted">
            Tracked
          </span>
        )}
        {entry.shortcut && (
          <kbd className="rounded-xs border border-line bg-surface-soft px-1.5 py-0.5 font-mono text-micro text-ink-subtle">
            {entry.shortcut}
          </kbd>
        )}
      </span>
    </li>
  );
};
