import { PROFILE_LIBRARY_SORT_OPTIONS } from '@/modules/user/constants';
import type { ProfileLibrarySort, ProfileLibrarySortProps } from '@/modules/user/types/profileLibrarySort';

/**
 * Ordering for the shelf. A native `<select>` rather than a custom menu: it is
 * keyboard-operable and screen-reader-announced for free, and it is the only
 * control in this toolbar, so a bespoke popover would add code and lose
 * behaviour.
 */
export const ProfileLibrarySortSelect = ({ value, onChange }: ProfileLibrarySortProps) => (
  <label className="flex items-center gap-2 text-xs text-ink-muted">
    <span className="hidden sm:inline">Sort</span>
    <select
      value={value}
      onChange={(event) => onChange(event.target.value as ProfileLibrarySort)}
      className="min-h-11 cursor-pointer rounded-control border border-line-control bg-surface-sunken px-2.5 text-xs font-semibold text-ink-secondary transition-colors hover:border-line-strong"
    >
      {PROFILE_LIBRARY_SORT_OPTIONS.map((option) => (
        <option key={option.id} value={option.id}>
          {option.label}
        </option>
      ))}
    </select>
  </label>
);
