'use client';

import { useState } from 'react';
import { IconHistory } from '@tabler/icons-react';
import { RewatchHistoryModal } from '@/features/rewatch/constants/modals';
import type { RewatchHistoryButtonProps } from '@/features/rewatch/types/rewatch';
import { IconButton } from '@/shared/ui/IconButton';

export const RewatchHistoryButton = ({
  mediaType,
  mediaId,
  title,
  count = 0,
  className,
}: RewatchHistoryButtonProps) => {
  const [open, setOpen] = useState(false);

  return (
    <>
      {open && (
        <RewatchHistoryModal
          mediaType={mediaType}
          mediaId={mediaId}
          title={title}
          initialCount={count}
          onClose={() => setOpen(false)}
        />
      )}

      <IconButton
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Open watch history for ${title}`}
        title="Watch history"
        icon={<IconHistory size={12} />}
        variant="soft"
        tone="neutral"
        size="md"
        className={className}
      />
    </>
  );
};
