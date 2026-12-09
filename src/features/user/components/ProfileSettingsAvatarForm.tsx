'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { IconCamera, IconLoader2, IconTrash } from '@tabler/icons-react';
import { PROFILE_SETTINGS_COPY } from '@/features/user/constants';
import type { ProfileSettingsAvatarFormProps } from '@/features/user/types/profileSettings';
import { toastError, toastSuccess } from '@/shared/lib/toast';

const MAX_AVATAR_BYTES = 4 * 1024 * 1024;

const readError = async (response: Response): Promise<string> => {
  try {
    const body = (await response.json()) as { error?: unknown };
    return typeof body.error === 'string' ? body.error : 'Could not save that image.';
  } catch {
    return 'Could not save that image.';
  }
};

/**
 * The portrait control on the settings page.
 *
 * It sits in the masthead beside the portrait it changes, rather than in a numbered
 * row: the page's four rows are decisions about visibility and identity, and this is
 * the image at the top of them. The upload posts to `/api/profile/avatar`, which
 * sniffs the bytes and mints the key server-side; the client only checks the size to
 * fail fast, never the type.
 */
export const ProfileSettingsAvatarForm = ({ hasImage }: ProfileSettingsAvatarFormProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const [pending, setPending] = useState<'upload' | 'remove' | null>(null);

  const upload = async (file: File): Promise<void> => {
    if (file.size > MAX_AVATAR_BYTES) {
      toastError(new Error('That image is larger than 4MB.'));
      return;
    }

    setPending('upload');
    try {
      const body = new FormData();
      body.append('file', file);
      const response = await fetch('/api/profile/avatar', { method: 'POST', body });
      if (!response.ok) throw new Error(await readError(response));
      toastSuccess(PROFILE_SETTINGS_COPY.avatar.success);
      router.refresh();
    } catch (error) {
      toastError(error);
    } finally {
      setPending(null);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const remove = async (): Promise<void> => {
    setPending('remove');
    try {
      const response = await fetch('/api/profile/avatar', { method: 'DELETE' });
      if (!response.ok) throw new Error(await readError(response));
      toastSuccess(PROFILE_SETTINGS_COPY.avatar.removed);
      router.refresh();
    } catch (error) {
      toastError(error);
    } finally {
      setPending(null);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        aria-label={PROFILE_SETTINGS_COPY.avatar.change}
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void upload(file);
        }}
      />

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={pending !== null}
        className="h-control-sm inline-flex cursor-pointer items-center gap-1.5 rounded-control border border-line-control bg-surface-soft px-3 text-xs font-semibold text-ink-secondary transition-colors hover:border-line-strong hover:bg-surface-soft-hover hover:text-ink disabled:cursor-wait disabled:opacity-60"
      >
        {pending === 'upload' ? (
          <IconLoader2 size={13} className="animate-spin motion-reduce:animate-none" aria-hidden />
        ) : (
          <IconCamera size={13} aria-hidden />
        )}
        {pending === 'upload'
          ? PROFILE_SETTINGS_COPY.avatar.uploading
          : PROFILE_SETTINGS_COPY.avatar.change}
      </button>

      {hasImage ? (
        <button
          type="button"
          onClick={() => void remove()}
          disabled={pending !== null}
          className="h-control-sm inline-flex cursor-pointer items-center gap-1.5 rounded-control border border-line bg-transparent px-3 text-xs font-semibold text-ink-muted transition-colors hover:border-line-strong hover:text-ink disabled:cursor-wait disabled:opacity-60"
        >
          {pending === 'remove' ? (
            <IconLoader2 size={13} className="animate-spin motion-reduce:animate-none" aria-hidden />
          ) : (
            <IconTrash size={13} aria-hidden />
          )}
          {PROFILE_SETTINGS_COPY.avatar.remove}
        </button>
      ) : null}

      <span className="text-micro text-ink-subtle">{PROFILE_SETTINGS_COPY.avatar.hint}</span>
    </div>
  );
};
