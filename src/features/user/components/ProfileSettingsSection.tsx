import type { ProfileSettingsSectionProps } from '@/features/user/types/profileSettings';

/**
 * One numbered settings row, as the "Document" direction draws it.
 *
 * A grid, not a card: a 290px label column carrying the number, the title and the
 * one-line explanation, then the control in the remaining space. The hairline is
 * `border-top` on each row, so the section list reads as one continuous document
 * rather than four floating cards — which is the direction's whole argument, that
 * settings are a list of numbered decisions, not a wall of boxes.
 *
 * The control column takes everything the label column does not, which is the
 * whole point of this direction: the sheet caps it at 560px and leaves a third of
 * a wide screen empty, and that gutter was the reason Control room's cards never
 * looked like they belonged in the frame. Individual *text* controls still keep a
 * readable measure inside the column — a 892px-wide input is a paragraph, not a
 * field — so the cap moved from the column to the input.
 */
export const ProfileSettingsSection = ({
  id,
  index,
  title,
  description,
  children,
}: ProfileSettingsSectionProps) => (
  <section
    id={id}
    aria-labelledby={`${id}-title`}
    className="grid scroll-mt-24 gap-x-[34px] gap-y-4 border-t border-line py-[22px] md:grid-cols-[220px_minmax(0,1fr)] lg:grid-cols-[290px_minmax(0,1fr)]"
  >
    <div className="min-w-0">
      <span aria-hidden className="block font-mono text-micro font-semibold text-accent-ink">
        {index}
      </span>
      <h2
        id={`${id}-title`}
        className="mt-1.5 text-sm leading-[18px] font-extrabold tracking-compact text-ink"
      >
        {title}
      </h2>
      <p className="mt-[5px] text-micro leading-[1.6] text-ink-muted">{description}</p>
    </div>

    <div className="min-w-0">{children}</div>
  </section>
);
