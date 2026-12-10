import { IconCheck, IconChevronDown } from '@tabler/icons-react';
import { PROFILE_LIBRARY_SORT_OPTIONS } from '@/features/user/constants';
import type { ProfileLibrarySortProps } from '@/features/user/types/profileLibrarySort';
import { Dropdown } from '@/shared/ui/Dropdown';

/**
 * Ordering for the shelf, as the sheet's compact chip — the shared `Dropdown`.
 *
 * It used to be a native `<select>` stretched invisibly over a label, which kept
 * keyboard behaviour for free but meant two different menus lived on one page (this
 * one and the profile's own `Dropdown`s). The shared menu now owns the trigger,
 * the panel, the arrows and the focus return; the chip is just its trigger.
 */
export const ProfileLibrarySortDropdown = ({ value, onChange }: ProfileLibrarySortProps) => {
  const current = PROFILE_LIBRARY_SORT_OPTIONS.find((option) => option.id === value) ?? {
    id: 'recent' as const,
    label: 'Recently added',
  };

  return (
    <Dropdown
      label="Sort the shelf"
      triggerLabel={`Sort the shelf: ${current.label}`}
      align="end"
      triggerClassName="h-8 px-2.5 text-micro"
      trigger={
        <>
          {current.label}
          <IconChevronDown size={13} className="text-ink-muted" aria-hidden />
        </>
      }
      items={PROFILE_LIBRARY_SORT_OPTIONS.map((option) => ({
        id: option.id,
        label: option.label,
        icon: option.id === value ? IconCheck : undefined,
        onSelect: () => onChange(option.id),
      }))}
    />
  );
};
