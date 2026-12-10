'use client';

import { IconFlag } from '@tabler/icons-react';
import type { CommentReportButtonProps } from '@/features/comments/types/commentReport';
import { IconButton } from '@/shared/ui/IconButton';

/** The flag that opens the report form, next to a review that is not yours. */
export const CommentReportButton = ({ onOpen, disabled }: CommentReportButtonProps) => (
  <IconButton
    type="button"
    onClick={onOpen}
    disabled={disabled}
    aria-label="Report this review"
    title="Report review"
    variant="soft"
    size="sm"
    icon={<IconFlag size={12} />}
  />
);
