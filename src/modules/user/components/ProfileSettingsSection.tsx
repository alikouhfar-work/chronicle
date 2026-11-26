import type { ProfileSettingsSectionProps } from '@/modules/user/types/profileSettings';

/**
 * One settings band. A hairline above the heading does the dividing, so the page
 * reads as a document with sections rather than a pile of glass cards — the
 * shipped version stacked four panels of identical weight, and nothing told the
 * eye where to start.
 */
export const ProfileSettingsSection = ({
  id,
  title,
  description,
  aside,
  children,
}: ProfileSettingsSectionProps) => (
  <section id={id} className="scroll-mt-24 border-t border-line pt-6" aria-labelledby={`${id}-title`}>
    <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
      <div className="min-w-0 space-y-1">
        <h2 id={`${id}-title`} className="text-sm font-bold text-ink">
          {title}
        </h2>
        {description && <p className="text-xs leading-relaxed text-ink-muted">{description}</p>}
      </div>
      {aside}
    </div>
    {children}
  </section>
);
