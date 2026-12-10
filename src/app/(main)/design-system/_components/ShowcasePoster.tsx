import { MediaPosterImage } from '@/shared/ui/MediaPosterImage';

/**
 * The artwork primitive, mounted in the only context it is designed for: a
 * positioned box with the poster's own aspect ratio. It always paints a
 * title-derived gradient behind the image, so the no-artwork state is a real
 * variant rather than a failure — the two boxes here are that state at a card size
 * and at a wide size.
 *
 * The image state is not shown on purpose: `path` is a TMDB file id, and the CDN is
 * not reachable from this machine, so a with-image specimen would be a broken tile
 * in the gallery rather than a reviewable one. The placeholder is the half of the
 * component that has no network dependency.
 */
export const ShowcasePosterSpecimen = () => (
  <div className="flex flex-wrap items-end gap-3">
    <div className="relative aspect-2/3 w-[92px] shrink-0 overflow-hidden rounded-control border border-line">
      <MediaPosterImage title="Dune: Part Two" path={null} alt="No artwork for Dune: Part Two" />
    </div>
    <div className="relative aspect-2/3 w-[150px] shrink-0 overflow-hidden rounded-card border border-line">
      <MediaPosterImage
        title="The Bear"
        path={null}
        alt="No artwork for The Bear"
        size="w780"
        sizes="150px"
      />
    </div>
    <div className="relative aspect-2/3 w-[92px] shrink-0 overflow-hidden rounded-control border border-line">
      <MediaPosterImage
        title="Dune: Part Two"
        path={null}
        alt="No artwork, custom placeholder"
        placeholderClassName="from-accent/25 to-surface"
      />
    </div>
  </div>
);
