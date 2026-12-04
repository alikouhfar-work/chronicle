import { getMonogram, getMonogramClass, getMonogramLetter } from '@/shared/lib/monogram';
import type { AvatarProps, AvatarSize } from '@/shared/types/avatar';

/** Sizes the sheet's rail, community stacks and activity rows ask for. */
const SIZES: Record<AvatarSize, string> = {
  sm: 'size-7 text-micro',
  md: 'size-9 text-micro',
  lg: 'size-14 text-base',
  xl: 'size-16 text-xl',
};

/**
 * The one place a user/person picture is rendered: the image when there is one,
 * a monogram tile otherwise. Never a broken `<img>` for a missing portrait.
 *
 * The initials and the colour family come from `shared/lib/monogram`, which is
 * the single source of truth for both. A surface that derives its own monogram
 * eventually disagrees with the others, which is exactly what had happened
 * between the profile rail and the settings page: the rail passed `hero` and the
 * masthead did not, so one account appeared in two colours a screen apart.
 *
 * `hero` is for the account a page is *about* — the rail on `/user/[username]`
 * and the masthead on `/settings/profile` both pass it.
 *
 * **The size lives on the outer wrapper, and the inner tile fills it.** The
 * reverse — size on the inner, `h-full w-full` on it too — silently collapses the
 * whole avatar: `h-full` is 100% of an auto-height parent, so it wins over
 * `size-7` and the tile shrinks to the width of its own letters. That is exactly
 * how the follow stacks rendered as 8×13 slivers.
 */
export const Avatar = ({
  name,
  image,
  size = 'md',
  className,
  hero,
  presence,
  px,
  compact,
}: AvatarProps) => {
  // An explicit pixel size wins outright: it is set inline, so it never competes
  // with the step's class in the cascade.
  const dimensions = px ? '' : SIZES[size];
  const pxStyle = px
    ? ({ width: px, height: px, fontSize: Math.round(px * 0.32) } as const)
    : undefined;

  return (
    <span
      className={`relative inline-flex shrink-0 rounded-pill ${dimensions} ${className ?? ''}`}
      style={pxStyle}
    >
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={image}
          alt=""
          referrerPolicy="no-referrer"
          className={`block h-full w-full rounded-pill border object-cover ${
            hero ? 'border-accent-line shadow-glow' : 'border-line'
          }`}
        />
      ) : (
        <span
          aria-hidden
          className={`flex h-full w-full items-center justify-center rounded-pill font-extrabold tracking-compact ${getMonogramClass(
            name,
            hero,
          )}`}
        >
          {compact ? getMonogramLetter(name) : getMonogram(name)}
        </span>
      )}

      {presence && (
        <span
          aria-hidden
          className="absolute right-0 bottom-0 size-2.5 rounded-pill border-2 border-surface bg-success"
        />
      )}
    </span>
  );
};
