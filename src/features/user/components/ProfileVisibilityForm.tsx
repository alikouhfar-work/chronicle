'use client';

import { useState } from 'react';
import { IconCheck, IconLoader2 } from '@tabler/icons-react';
import { updateLibraryVisibility } from '@/features/user/actions/updateLibraryVisibility';
import {
  PROFILE_VISIBILITY_ICONS,
  PROFILE_VISIBILITY_OPTIONS,
  VISIBILITY_COPY,
} from '@/features/user/constants';
import type { ProfileLibraryVisibility } from '@/features/user/types/profileLibrary';
import type { ProfileVisibilityFormProps } from '@/features/user/types/profileVisibilityForm';
import { toastError, toastSuccess } from '@/shared/lib/toast';
import { Button } from '@/shared/ui/Button';

/** One glyph per option, matching the sheet's icon-beside-label treatment. */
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
          {PROFILE_VISIBILITY_OPTIONS.map((option) => {
            const isActive = selected === option;
            return (
              <Button
                key={option}
                type="button"
                variant="ghost"
                tone="neutral"
                size="sm"
                onClick={() => void choose(option)}
                disabled={saving !== null}
                aria-pressed={isActive}
                title={VISIBILITY_COPY[option].description}
                className={`min-h-11 items-center gap-1.5 rounded-xs px-3 text-micro ${
                  isActive
                    ? 'bg-surface-raised text-ink shadow-card hover:bg-surface-raised'
                    : 'text-ink-muted hover:bg-surface-soft hover:text-ink-secondary'
                }`}
              >
                {indicator(option)}
                {VISIBILITY_COPY[option].label}
              </Button>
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
        {PROFILE_VISIBILITY_OPTIONS.map((option) => {
          const isActive = selected === option;
          const copy = VISIBILITY_COPY[option];
          const Icon = PROFILE_VISIBILITY_ICONS[option];

          return (
            <Button
              key={option}
              type="button"
              variant="ghost"
              tone="neutral"
              onClick={() => void choose(option)}
              disabled={saving !== null}
              aria-pressed={isActive}
              className={`min-h-[62px] w-full items-start gap-[11px] rounded-control border px-[14px] py-[13px] text-left ${
                isActive
                  ? 'border-accent-line bg-accent-soft hover:bg-accent-soft'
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
            </Button>
          );
        })}
      </div>
    </fieldset>
  );
};
