import { IconChevronDown } from '@tabler/icons-react';
import { PROFILE_LIBRARY_SORT_OPTIONS } from '@/features/user/constants';
import type { ProfileLibrarySort, ProfileLibrarySortProps } from '@/features/user/types/profileLibrarySort';

/**
 * Ordering for the shelf, as the sheet's compact chip.
 *
 * Still a native `<select>`, only dressed as a chip: wrapping a real select keeps
 * keyboard operation and screen-reader announcement for free, while a bespoke
 * popover would reimplement both. The visible label is the current option and the
 * chevron is decorative; the select itself is transparent and stretched over the
 * whole chip, so the click target is the chip rather than the text.
 */
export const ProfileLibrarySortSelect = ({ value, onChange }: ProfileLibrarySortProps) => {
  const current = PROFILE_LIBRARY_SORT_OPTIONS.find((option) => option.id === value);

  return (
    <label className="relative inline-flex h-[34px] cursor-pointer items-center gap-2 rounded-[10px] border border-line bg-surface-soft pr-2.5 pl-[11px] text-micro font-semibold text-ink-secondary transition-colors hover:border-line-strong">
      <span aria-hidden>{current?.label ?? 'Recently added'}</span>
      <IconChevronDown size={13} className="text-ink-muted" aria-hidden />
      <select
        value={value}
        onChange={(event) => onChange(event.target.value as ProfileLibrarySort)}
        aria-label="Sort the shelf"
        className="absolute inset-0 h-full w-full cursor-pointer appearance-none opacity-0"
      >
        {PROFILE_LIBRARY_SORT_OPTIONS.map((option) => (
          <option key={option.id} value={option.id}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
};
