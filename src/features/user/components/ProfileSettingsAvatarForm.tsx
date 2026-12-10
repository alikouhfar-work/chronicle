'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { IconCamera, IconLoader2, IconTrash, IconUpload } from '@tabler/icons-react';
import { PROFILE_SETTINGS_COPY } from '@/features/user/constants';
import type { ProfileSettingsAvatarFormProps } from '@/features/user/types/profileSettings';
import { ProfileSettingsAvatarCrop } from '@/features/user/components/ProfileSettingsAvatarCrop';
import { Avatar } from '@/shared/ui/Avatar';
import { ConfirmDialog, CONFIRM_CLOSE_ANIMATION_MS } from '@/shared/ui/ConfirmDialog';
import { Dropdown } from '@/shared/ui/Dropdown';
import type { DropdownItem as DropdownItemData } from '@/shared/types/dropdown';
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
  const closeTimer = useRef<number | null>(null);

  const [cropFile, setCropFile] = useState<File | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [pending, setPending] = useState<'upload' | 'remove' | null>(null);

  const hasImage = Boolean(image);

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

  const menuItems: DropdownItemData[] = [
    {
      id: 'upload',
      label: hasImage ? PROFILE_SETTINGS_COPY.avatar.replace : PROFILE_SETTINGS_COPY.avatar.add,
      icon: IconUpload,
      disabled: pending !== null,
      onSelect: () => inputRef.current?.click(),
    },
    ...(hasImage
      ? [
          {
            id: 'remove',
            label: PROFILE_SETTINGS_COPY.avatar.remove,
            icon: IconTrash,
            tone: 'danger' as const,
            disabled: pending !== null,
            onSelect: () => setConfirmOpen(true),
          },
        ]
      : []),
  ];

  return (
    <>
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

      {/* The portrait is the trigger of the shared menu. It used to be a button
          with a hand-rolled `role="menu"` panel beside it, which is how two menus
          on one page ended up with different dismiss and focus rules. */}
      <Dropdown
        label={PROFILE_SETTINGS_COPY.avatar.menuLabel}
        triggerLabel={
          hasImage ? PROFILE_SETTINGS_COPY.avatar.change : PROFILE_SETTINGS_COPY.avatar.add
        }
        align="start"
        triggerClassName="group/portrait relative block h-auto w-auto rounded-pill p-0 hover:bg-transparent"
        trigger={
          <>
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
          </>
        }
        items={menuItems}
      />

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
    </>
  );
};
