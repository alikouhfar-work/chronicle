'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';
import { clsx } from 'clsx';
import type { DropdownItem as DropdownItemData, DropdownProps } from '@/shared/types/dropdown';

/**
 * Rows close the menu they live in, including rows a caller composes as children
 * (`DropdownItem` used inside `<Dropdown>` for a row that owns its own action).
 */
const DropdownCloseContext = createContext<(() => void) | null>(null);

const itemClass = (tone: 'default' | 'danger', disabled: boolean): string =>
  clsx(
    'flex w-full items-center gap-2 rounded-xs px-2.5 py-2 text-left text-xs font-semibold transition-colors',
    tone === 'danger'
      ? 'text-danger hover:bg-danger-soft'
      : 'text-ink-secondary hover:bg-surface-soft hover:text-ink',
    disabled
      ? 'text-ink-disabled hover:bg-transparent hover:text-ink-disabled cursor-not-allowed'
      : 'cursor-pointer',
  );

/** One menu row, exported so a row that owns its own state can still look native. */
export const DropdownItem = ({
  icon: Icon,
  tone = 'default',
  disabled = false,
  onSelect,
  children,
}: {
  icon?: DropdownItemData['icon'];
  tone?: 'default' | 'danger';
  disabled?: boolean;
  onSelect: () => void;
  children: ReactNode;
}) => {
  const closeMenu = useContext(DropdownCloseContext);

  return (
    <button
      type="button"
      role="menuitem"
      disabled={disabled}
      onClick={() => {
        closeMenu?.();
        onSelect();
      }}
      className={itemClass(tone, disabled)}
    >
      {Icon ? <Icon size={14} className="shrink-0" aria-hidden /> : null}
      <span className="truncate">{children}</span>
    </button>
  );
};

const menuItems = (panel: HTMLElement | null): HTMLElement[] =>
  Array.from(
    panel?.querySelectorAll<HTMLElement>('[role="menuitem"]:not([disabled])') ?? [],
  );

/**
 * The one menu in the product.
 *
 * A trigger plus a panel, with the behaviour a menu has to have and a per-surface
 * implementation never does: `aria-haspopup="menu"`/`aria-expanded` on the trigger,
 * `role="menu"` on the panel, focus moved to the first row on open, arrows looping
 * between rows, Home/End, Escape returning focus to the trigger, Tab closing, and a
 * pointer-down outside closing it. The panel is drawn at `rounded-card` on
 * `surface-raised` with `shadow-popover`, one `rounded-xs` row per action, and a
 * danger tone for the destructive one.
 *
 * It stays anchored (no portal): a menu belongs to its trigger, and every consumer
 * places it in a container that does not clip — the details header is
 * `overflow-visible` for exactly this.
 */
export const Dropdown = ({
  label,
  trigger,
  triggerLabel,
  items = [],
  children,
  align = 'end',
  triggerClassName,
  className,
}: DropdownProps) => {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const close = useCallback((returnFocus = false) => {
    setOpen(false);
    if (returnFocus) triggerRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: PointerEvent): void => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: globalThis.KeyboardEvent): void => {
      if (event.key === 'Escape') close(true);
    };

    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    // First row takes focus, so the menu is usable without a mouse.
    menuItems(panelRef.current)[0]?.focus();

    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, close]);

  const onPanelKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
    if (event.key === 'Tab') {
      close();
      return;
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp' && event.key !== 'Home' && event.key !== 'End') {
      return;
    }
    event.preventDefault();

    const rows = menuItems(panelRef.current);
    if (rows.length === 0) return;
    const current = rows.indexOf(document.activeElement as HTMLElement);
    const last = rows.length - 1;

    if (event.key === 'Home') rows[0]?.focus();
    else if (event.key === 'End') rows[last]?.focus();
    else if (event.key === 'ArrowDown') rows[current === last ? 0 : current + 1]?.focus();
    else rows[current <= 0 ? last : current - 1]?.focus();
  };

  return (
    <div ref={rootRef} className="relative inline-block shrink-0">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-label={triggerLabel}
        aria-haspopup="menu"
        aria-expanded={open}
        className={clsx(
          'h-control-sm text-ink-secondary hover:text-ink inline-flex cursor-pointer items-center gap-1.5 rounded-control border border-line-control bg-surface-soft px-2.5 text-xs font-semibold transition-colors hover:border-line-strong hover:bg-surface-soft-hover',
          triggerClassName,
        )}
      >
        {trigger}
      </button>

      {open ? (
        <div
          ref={panelRef}
          role="menu"
          aria-label={label}
          onKeyDown={onPanelKeyDown}
          className={clsx(
            'animate-menu-in border-line bg-surface-raised shadow-popover absolute z-40 mt-2 flex w-max min-w-52 max-w-[calc(100vw-2rem)] flex-col gap-0.5 rounded-card border p-1.5',
            align === 'end' ? 'right-0' : 'left-0',
            className,
          )}
        >
          {items.map((item) => (
            <DropdownItem
              key={item.id}
              icon={item.icon}
              tone={item.tone}
              disabled={item.disabled}
              onSelect={() => {
                close();
                item.onSelect();
              }}
            >
              {item.label}
            </DropdownItem>
          ))}
          <DropdownCloseContext.Provider value={() => close()}>
            {children}
          </DropdownCloseContext.Provider>
        </div>
      ) : null}
    </div>
  );
};
