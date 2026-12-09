import Image from 'next/image';
import { IconArrowUpRight } from '@tabler/icons-react';
import type { DashboardHeroCurtainProps } from '@/features/dashboard/types/dashboardHero';

/**
 * The still that opens the hero.
 *
 * It is a *fact about the shelf*, not atmosphere: the source title is named on the
 * panel, so a viewer can tell what they are looking at and click through to it. An
 * unattributed backdrop would be the same pixels with no claim attached.
 *
 * The scrim is what buys the headline its contrast — an unscripted image can be
 * any brightness, so the text never sits on the raw artwork. Two stacked washes
 * (`scrim-soft` down from the top, a solid substrate ramp up from the bottom) keep
 * every ratio the design system promises regardless of which poster lands here.
 */
export const DashboardHeroCurtain = ({ curtain }: DashboardHeroCurtainProps) => (
  <>
    {curtain?.backdropPath ? (
      <Image
        src={curtain.backdropPath}
        alt=""
        fill
        priority
        unoptimized
        sizes="(max-width: 1280px) 100vw, 1280px"
        className="pointer-events-none object-cover object-center opacity-30"
      />
    ) : null}

    {/* Top wash: keeps the eyebrow legible over a bright still. */}
    <div className="pointer-events-none absolute inset-0 bg-linear-to-b from-scrim-soft via-transparent to-transparent" />
    {/* Bottom ramp into the substrate, so the ledger strip sits on solid ground. */}
    <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-surface-sunken via-surface-sunken/70 to-transparent" />
    {/* Left ramp: the headline column sits over the darkest part of the image. */}
    <div className="pointer-events-none absolute inset-0 bg-linear-to-r from-surface-sunken/90 via-surface-sunken/30 to-transparent" />

    {curtain ? (
      <a
        href={curtain.href}
        className="absolute top-4 right-4 z-20 flex max-w-[60%] items-center gap-2 rounded-pill border border-line-strong bg-scrim px-3 py-1.5 text-micro font-semibold text-ink-secondary transition-colors duration-150 hover:border-accent-line hover:text-accent-tint sm:top-6 sm:right-6"
      >
        <span className="truncate">{curtain.title}</span>
        {curtain.context ? (
          <span className="shrink-0 text-ink-subtle tabular-nums">{curtain.context}</span>
        ) : null}
        <IconArrowUpRight size={12} className="shrink-0 text-accent-ink" aria-hidden />
      </a>
    ) : null}
  </>
);
