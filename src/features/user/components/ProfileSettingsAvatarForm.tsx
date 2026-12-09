'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { IconCamera, IconLoader2, IconTrash, IconUpload } from '@tabler/icons-react';
import { PROFILE_SETTINGS_COPY } from '@/features/user/constants';
import type { ProfileSettingsAvatarFormProps } from '@/features/user/types/profileSettings';
import { ProfileSettingsAvatarCrop } from '@/features/user/components/ProfileSettingsAvatarCrop';
import { Avatar } from '@/shared/ui/Avatar';
import { ConfirmDialog, CONFIRM_CLOSE_ANIMATION_MS } from '@/shared/ui/ConfirmDialog';
import { toastError, toastSuccess } from '@/shared/lib/toast';

const MAX_SOURCE_BYTES = 4 * 1024 * 1024;
const CLOSE_ANIMATION_MS = CONFIRM_CLOSE_ANIMATION_MS;

const readError = async (response: Response): Promise<string> => {
  try {
    const body = (await response.json()) as { error?: unknown };
    return typeof body.error === 'string' ? body.error : 'Could not save that image.';
  } catch {
    return 'Could not save that image.';
  }
};

/**
 * The portrait, as its own control.
 *
 * A separate "Change photo" button made the image and the button two different
 * targets for one job, and the portrait is already the thing the page is about.
 * So the image is the button: hovering or focusing it dims the portrait and shows
 * a camera, tapping it opens a small menu (replace / remove), and a corner badge
 * keeps the affordance visible on touch, where there is no hover.
 *
 * A chosen file never uploads straight away — it opens the 1:1 crop, because the
 * portrait is displayed round and the server has no way to know which square the
 * user meant. Only the cropped 512px JPEG is posted; the size check on the source
 * happens first so a 40MB photo fails in the browser instead of on the wire.
 */
export const ProfileSettingsAvatarForm = ({ name, image }: ProfileSettingsAvatarFormProps) => {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef<number | null>(null);

  const [menuOpen, setMenuOpen] = useState(false);
  const [cropFile, setCropFile] = useState<File | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [pending, setPending] = useState<'upload' | 'remove' | null>(null);

  const hasImage = Boolean(image);

  // A menu is dismissible the three ways people expect: outside, Escape, or a
  // choice. Escape returns focus to the portrait that opened it.
  useEffect(() => {
    if (!menuOpen) return;

    const onPointerDown = (event: PointerEvent): void => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setMenuOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key !== 'Escape') return;
      setMenuOpen(false);
      triggerRef.current?.focus();
    };

    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  useEffect(
    () => () => {
      if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
    },
    [],
  );

  const closeConfirm = useCallback(() => {
    setLeaving(true);
    closeTimer.current = window.setTimeout(() => {
      setConfirmOpen(false);
      setLeaving(false);
    }, CLOSE_ANIMATION_MS);
  }, []);

  const upload = useCallback(
    async (blob: Blob): Promise<void> => {
      setPending('upload');
      try {
        const body = new FormData();
        body.append('file', new File([blob], 'portrait.jpg', { type: 'image/jpeg' }));
        const response = await fetch('/api/profile/avatar', { method: 'POST', body });
        if (!response.ok) throw new Error(await readError(response));

        toastSuccess(PROFILE_SETTINGS_COPY.avatar.success);
        setCropFile(null);
        router.refresh();
      } catch (error) {
        toastError(error);
      } finally {
        setPending(null);
      }
    },
    [router],
  );

  const remove = useCallback(async (): Promise<void> => {
    setPending('remove');
    try {
      const response = await fetch('/api/profile/avatar', { method: 'DELETE' });
      if (!response.ok) throw new Error(await readError(response));

      toastSuccess(PROFILE_SETTINGS_COPY.avatar.removed);
      closeConfirm();
      router.refresh();
    } catch (error) {
      toastError(error);
    } finally {
      setPending(null);
    }
  }, [closeConfirm, router]);

  return (
    <div ref={rootRef} className="relative shrink-0">
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        aria-label={PROFILE_SETTINGS_COPY.avatar.change}
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = '';
          if (!file) return;
          if (file.size > MAX_SOURCE_BYTES) {
            toastError(new Error('That image is larger than 4MB.'));
            return;
          }
          setCropFile(file);
        }}
      />

      <button
        ref={triggerRef}
        type="button"
        onClick={() => {
          if (hasImage) setMenuOpen((open) => !open);
          else inputRef.current?.click();
        }}
        aria-haspopup={hasImage ? 'menu' : undefined}
        aria-expanded={hasImage ? menuOpen : undefined}
        aria-label={hasImage ? PROFILE_SETTINGS_COPY.avatar.change : PROFILE_SETTINGS_COPY.avatar.add}
        className="group/portrait relative block cursor-pointer rounded-pill disabled:cursor-wait"
        disabled={pending !== null}
      >
        <Avatar name={name} image={image} hero px={56} />

        {/* Hover and focus dim the portrait and name the action; on touch the
            camera badge alone carries it. */}
        <span
          aria-hidden
          className="bg-scrim-strong absolute inset-0 grid place-items-center rounded-pill opacity-0 transition-opacity group-hover/portrait:opacity-100 group-focus-visible/portrait:opacity-100"
        >
          {pending === 'upload' ? (
            <IconLoader2
              size={18}
              className="text-ink animate-spin motion-reduce:animate-none"
              aria-hidden
            />
          ) : (
            <IconCamera size={18} className="text-ink" aria-hidden />
          )}
        </span>

        <span
          aria-hidden
          className="text-ink-secondary border-line-control bg-surface-raised shadow-card absolute -right-0.5 -bottom-0.5 grid size-6 place-items-center rounded-pill border"
        >
          {pending === 'remove' ? (
            <IconLoader2 size={11} className="animate-spin motion-reduce:animate-none" />
          ) : (
            <IconCamera size={12} />
          )}
        </span>
      </button>

      {menuOpen ? (
        <div
          role="menu"
          aria-label={PROFILE_SETTINGS_COPY.avatar.menuLabel}
          className="border-line bg-surface-raised shadow-popover absolute top-full left-0 z-30 mt-2 w-52 rounded-control border p-1"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setMenuOpen(false);
              inputRef.current?.click();
            }}
            className="text-ink-secondary hover:text-ink flex w-full cursor-pointer items-center gap-2 rounded-xs px-2.5 py-2 text-left text-xs font-semibold transition-colors hover:bg-surface-soft"
          >
            <IconUpload size={14} aria-hidden />
            {hasImage
              ? PROFILE_SETTINGS_COPY.avatar.replace
              : PROFILE_SETTINGS_COPY.avatar.add}
          </button>
          {hasImage ? (
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenuOpen(false);
                setConfirmOpen(true);
              }}
              className="text-danger hover:bg-danger-soft flex w-full cursor-pointer items-center gap-2 rounded-xs px-2.5 py-2 text-left text-xs font-semibold transition-colors"
            >
              <IconTrash size={14} aria-hidden />
              {PROFILE_SETTINGS_COPY.avatar.remove}
            </button>
          ) : null}
        </div>
      ) : null}

      {cropFile ? (
        <ProfileSettingsAvatarCrop
          file={cropFile}
          pending={pending === 'upload'}
          onCancel={() => setCropFile(null)}
          onConfirm={(blob) => void upload(blob)}
        />
      ) : null}

      <ConfirmDialog
        open={confirmOpen}
        leaving={leaving}
        pending={pending === 'remove'}
        title={PROFILE_SETTINGS_COPY.avatar.confirmTitle}
        description={PROFILE_SETTINGS_COPY.avatar.confirmBody}
        confirmLabel={PROFILE_SETTINGS_COPY.avatar.remove}
        cancelLabel="Keep photo"
        icon={IconTrash}
        onCancel={closeConfirm}
        onConfirm={() => void remove()}
      />
    </div>
  );
};
