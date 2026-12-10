'use client';

import type { LibraryMediaTrackButtonProps } from '@/features/library/types/libraryMediaTrackButton';
import { addMediaAction } from '@/features/library/actions/addMediaAction';
import { IconPlus } from '@tabler/icons-react';
import { clsx } from 'clsx';
import { useServerAction } from '@/shared/hooks/useServerAction';
import { Button } from '@/shared/ui/Button';

export const LibraryMediaTrackButton = ({
  tmdbId,
  mediaType,
  className,
  unstyled,
  label = 'Add',
}: LibraryMediaTrackButtonProps) => {
  const { execute: addMedia, isPending } = useServerAction(
    () => addMediaAction({ tmdbId, mediaType }),
    {
      successMessage: 'Added to your library',
      errorMessage: 'Couldn’t add this title. Please try again.',
    },
  );

  return (
    <Button
      variant={unstyled ? 'ghost' : 'solid'}
      tone="accent"
      size="sm"
      onClick={addMedia}
      loading={isPending}
      icon={<IconPlus size={12} strokeWidth={2.6} />}
      aria-label="Add to your library"
      className={clsx('gap-1', !unstyled && 'font-bold', className)}
    >
      <span>{label}</span>
    </Button>
  );
};
