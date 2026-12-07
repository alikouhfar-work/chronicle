'use client';

import { useCallback, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { IconLoader2 } from '@tabler/icons-react';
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
      <div className="bg-scrim-strong absolute inset-0 backdrop-blur-sm" />

      <div
        className="glass-card rounded-card border-line relative w-full max-w-xs space-y-4 border p-5"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="space-y-1">
          <h3 className="text-ink text-sm font-bold">{title}</h3>
          <p className="text-ink-muted text-xs leading-relaxed">{description}</p>
          {children}
        </div>

        <div className="flex items-center justify-end gap-2">
          <button
            ref={cancelRef}
            type="button"
            onClick={onCancel}
            disabled={pending}
            className="apple-pill-btn border-line bg-surface-soft text-ink-secondary hover:bg-surface-soft-hover hover:text-ink cursor-pointer border px-3.5 py-1.5 text-xs font-semibold transition-colors disabled:cursor-wait disabled:opacity-60"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={pending}
            aria-busy={pending}
            className="apple-pill-btn border-danger/30 bg-danger-soft text-danger hover:bg-danger/90/30 inline-flex cursor-pointer items-center gap-1.5 border px-3.5 py-1.5 text-xs font-bold transition-colors disabled:cursor-wait disabled:opacity-60"
          >
            {pending && (
              <IconLoader2 size={12} className="animate-spin motion-reduce:animate-none" />
            )}
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
};
