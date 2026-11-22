'use client';

import { useState } from 'react';
import { IconCheck, IconLoader2 } from '@tabler/icons-react';
import { updateLibraryVisibility } from '@/modules/user/actions/updateLibraryVisibility';
import type { ProfileLibraryVisibility } from '@/modules/user/types/profileLibrary';
import { toastError, toastSuccess } from '@/shared/lib/toast';

const OPTIONS: Array<{ value: ProfileLibraryVisibility; label: string; hint: string }> = [
  { value: 'public', label: 'Everyone', hint: 'Anyone signed in can see your library.' },
  { value: 'followers', label: 'Followers', hint: 'Only people who follow you.' },
  { value: 'private', label: 'Only me', hint: 'Your library stays yours.' },
];

/** Owner-only. Each option writes immediately; there is no Save button to forget. */
export const ProfileVisibilityForm = ({ value }: { value: ProfileLibraryVisibility }) => {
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

  return (
    <fieldset className="space-y-2">
      <legend className="text-xs font-semibold text-ink-secondary">Who can see your library</legend>
      <div className="grid gap-1.5 sm:grid-cols-3">
        {OPTIONS.map((option) => {
          const isSelected = selected === option.value;
          const isSaving = saving === option.value;

          return (
            <button
              key={option.value}
              type="button"
              onClick={() => void choose(option.value)}
              disabled={saving !== null}
              aria-pressed={isSelected}
              className={`flex cursor-pointer flex-col items-start gap-0.5 rounded-control border px-3 py-2 text-left transition-colors disabled:cursor-wait disabled:opacity-60 ${
                isSelected
                  ? 'border-accent-ink bg-accent-bright/15'
                  : 'border-line bg-surface-soft hover:border-line-strong'
              }`}
            >
              <span className="flex items-center gap-1.5 text-xs font-bold text-ink">
                {isSaving ? (
                  <IconLoader2 size={12} className="animate-spin motion-reduce:animate-none" />
                ) : isSelected ? (
                  <IconCheck size={12} className="text-accent-ink" />
                ) : null}
                {option.label}
              </span>
              <span className="text-micro leading-snug text-ink-muted">{option.hint}</span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
};
