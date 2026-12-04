'use client';

import { useState } from 'react';
import { IconCheck, IconGlobe, IconLoader2, IconLock, IconUsers } from '@tabler/icons-react';
import { updateLibraryVisibility } from '@/modules/user/actions/updateLibraryVisibility';
import { VISIBILITY_COPY } from '@/modules/user/constants';
import type { ProfileLibraryVisibility } from '@/modules/user/types/profileLibrary';
import type { ProfileVisibilityFormProps } from '@/modules/user/types/profileVisibilityForm';
import { toastError, toastSuccess } from '@/shared/lib/toast';

const OPTIONS: readonly ProfileLibraryVisibility[] = ['public', 'followers', 'private'];

/** One glyph per option, matching the sheet's icon-beside-label treatment. */
const OPTION_ICONS = {
  public: IconGlobe,
  followers: IconUsers,
  private: IconLock,
} as const;

/**
 * Owner-only. Each option writes immediately; there is no Save button to forget.
 *
 * Two shapes of the same control: `cards` explains every option (settings page,
 * where the decision is the page's subject) and `segmented` is a compact strip
 * (the public profile's owner view, where it is one detail among several). The
 * write path and the optimistic state are identical in both.
 */
export const ProfileVisibilityForm = ({ value, variant = 'cards' }: ProfileVisibilityFormProps) => {
  const [selected, setSelected] = useState(value);
  const [saving, setSaving] = useState<ProfileLibraryVisibility | null>(null);

  const choose = async (next: ProfileLibraryVisibility) => {
    if (next === selected || saving) return;

    setSaving(next);
    const result = await updateLibraryVisibility(next);
    setSaving(null);

    if (!result.success) {
      toastError(result.error, 'Couldn’t change who sees your library.');
      return;
    }

    setSelected(next);
    toastSuccess('Your library visibility is updated.');
  };

  const indicator = (option: ProfileLibraryVisibility) =>
    saving === option ? (
      <IconLoader2 size={12} className="animate-spin motion-reduce:animate-none" />
    ) : selected === option ? (
      <IconCheck size={12} className="text-accent-ink" aria-hidden />
    ) : null;

  if (variant === 'segmented') {
    return (
      <fieldset className="min-w-0">
        <legend className="sr-only">Who can see your library</legend>
        <div className="inline-flex min-h-12 items-center gap-0.5 rounded-control border border-line bg-surface-sunken p-0.5">
          {OPTIONS.map((option) => {
            const isActive = selected === option;
            return (
              <button
                key={option}
                type="button"
                onClick={() => void choose(option)}
                disabled={saving !== null}
                aria-pressed={isActive}
                title={VISIBILITY_COPY[option].description}
                className={`flex min-h-11 cursor-pointer items-center gap-1.5 rounded-xs px-3 text-micro font-semibold transition-colors disabled:cursor-wait disabled:opacity-60 ${
                  isActive
                    ? 'bg-surface-raised text-ink shadow-card'
                    : 'text-ink-muted hover:bg-surface-soft hover:text-ink-secondary'
                }`}
              >
                {indicator(option)}
                {VISIBILITY_COPY[option].label}
              </button>
            );
          })}
        </div>
      </fieldset>
    );
  }

  return (
    <fieldset>
      <legend className="sr-only">Who can see your library</legend>
      <div className="grid gap-2">
        {OPTIONS.map((option) => {
          const isActive = selected === option;
          const copy = VISIBILITY_COPY[option];
          const Icon = OPTION_ICONS[option];

          return (
            <button
              key={option}
              type="button"
              onClick={() => void choose(option)}
              disabled={saving !== null}
              aria-pressed={isActive}
              className={`flex min-h-[62px] cursor-pointer items-start gap-[11px] rounded-control border px-[14px] py-[13px] text-left transition-colors disabled:cursor-wait disabled:opacity-60 ${
                isActive
                  ? 'border-accent-line bg-accent-soft'
                  : 'border-line bg-surface-soft hover:border-line-control'
              }`}
            >
              <span
                aria-hidden
                className={`mt-0.5 grid size-[15px] shrink-0 place-items-center rounded-pill border-[1.5px] ${
                  isActive ? 'border-accent-strong' : 'border-line-control'
                }`}
              >
                {isActive && <span className="size-[7px] rounded-pill bg-accent-strong" />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1.5 text-xs leading-[13px] font-bold text-ink">
                  <Icon size={13} className="text-accent-ink" aria-hidden />
                  {copy.label}
                  {saving === option && (
                    <IconLoader2 size={11} className="animate-spin motion-reduce:animate-none" />
                  )}
                </span>
                <span className="mt-[3px] block text-micro leading-[1.55] text-ink-muted">
                  {copy.option}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
};
