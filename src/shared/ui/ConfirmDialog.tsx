'use client';

import { useCallback, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { IconAlertTriangle, IconLoader2 } from '@tabler/icons-react';
import type { ConfirmDialogProps } from '@/shared/types/confirmDialog';

/**
 * The close animation is a class on the outgoing element, so the component has to
 * outlive the click by the length of the fade. Kept as a named constant so a test
 * can advance the clock by exactly this much instead of guessing.
 */
export const CONFIRM_CLOSE_ANIMATION_MS = 150;

/**
 * A destructive confirmation. See `confirmDialog.ts` for why it portals, why it
 * stops propagation, and why Cancel holds focus.
 *
 * The shape is the design system's dialog: a `surface-raised` panel with a hairline,
 * an icon tile at the `rounded-xs` step, a real title rank, and a footer ruled off
 * from the copy. The confirm control is the only filled-danger button in the app,
 * which is what makes it read as destructive rather than as one more soft chip.
 */
export const ConfirmDialog = ({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel,
  pending,
  leaving,
  onCancel,
  onConfirm,
  children,
}: ConfirmDialogProps) => {
  const cancelRef = useRef<HTMLButtonElement>(null);

  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !pending) onCancel();
    },
    [onCancel, pending],
  );

  useEffect(() => {
    if (!open) return;

    document.addEventListener('keydown', handleKeyDown);
    // Scroll lock: the dialog is modal, so the page behind it must not move.
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    cancelRef.current?.focus();

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, handleKeyDown]);

  if (!open) return null;

  return createPortal(
    <div
      role="alertdialog"
      aria-modal="true"
      aria-label={title}
      className={`fixed inset-0 z-[100] flex items-center justify-center p-4 ${
        leaving ? 'animate-fade-out' : 'animate-fade-in'
      }`}
      onClick={(event) => {
        // Portal events bubble through the React tree, not the DOM: without this
        // a backdrop click reaches whatever card link surrounds the trigger.
        event.stopPropagation();
        if (!pending) onCancel();
      }}
    >
      <div className="absolute inset-0 bg-scrim-strong backdrop-blur-sm" />

      <div
        className="relative w-full max-w-md overflow-hidden rounded-card border border-line bg-surface-raised shadow-popover"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="space-y-4 p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-xs border border-danger/30 bg-danger-soft text-danger">
              <IconAlertTriangle size={17} aria-hidden />
            </span>
            <div className="min-w-0 space-y-1.5">
              <h2 className="text-base font-bold tracking-tight text-ink">{title}</h2>
              <p className="text-sm leading-relaxed text-ink-secondary">{description}</p>
            </div>
          </div>
          {children}
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-line px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
          <button
            ref={cancelRef}
            type="button"
            onClick={onCancel}
            disabled={pending}
            className="h-control-sm cursor-pointer rounded-control border border-line-control bg-surface-soft px-4 text-xs font-semibold text-ink-secondary transition-colors hover:border-line-strong hover:bg-surface-soft-hover hover:text-ink disabled:cursor-wait disabled:opacity-60"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={pending}
            aria-busy={pending}
            className="h-control-sm inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-control border border-danger/40 bg-danger px-4 text-xs font-bold text-canvas transition-colors hover:bg-danger/90 disabled:cursor-wait disabled:opacity-60"
          >
            {pending && (
              <IconLoader2 size={13} className="animate-spin motion-reduce:animate-none" />
            )}
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
};
