'use client';

import { useContext } from 'react';
import { DropdownCloseContext } from '@/shared/lib/dropdownCloseContext';
import { Button } from '@/shared/ui/Button';
import type { DropdownItemProps } from '@/shared/types/dropdown';

/** One menu row, exported so a row that owns its own state can still look native. */
export const DropdownItem = ({
  icon: Icon,
  tone = 'default',
  disabled = false,
  onSelect,
  children,
}: DropdownItemProps) => {
  const closeMenu = useContext(DropdownCloseContext);

  return (
    <Button
      type="button"
      role="menuitem"
      variant="ghost"
      tone={tone === 'danger' ? 'danger' : 'neutral'}
      disabled={disabled}
      onClick={() => {
        closeMenu?.();
        onSelect();
      }}
      icon={Icon ? <Icon size={14} className="shrink-0" aria-hidden /> : undefined}
      className="w-full justify-start gap-2 rounded-xs px-2.5 py-2 text-left"
    >
      <span className="truncate">{children}</span>
    </Button>
  );
};
