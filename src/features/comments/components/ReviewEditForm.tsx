import { MentionComposerTextarea } from '@/features/comments/components/MentionComposerTextarea';
import { COMMENT_MAX_LENGTH } from '@/features/comments/constants';
import type { ReviewEditFormProps } from '@/features/comments/types/reviewEditForm';
import { Button } from '@/shared/ui/Button';

/** In-place review editing: the same mention composer, with cancel/save. */
export const ReviewEditForm = ({
  value,
  onChange,
  mentionIds,
  onMentionIdsChange,
  saving,
  onCancel,
  onSave,
}: ReviewEditFormProps) => (
  <div className="mt-2 space-y-2">
    <MentionComposerTextarea
      value={value}
      onChange={onChange}
      mentionIds={mentionIds}
      onMentionIdsChange={onMentionIdsChange}
      disabled={saving}
      maxLength={COMMENT_MAX_LENGTH}
    />
    <div className="flex items-center justify-end gap-2">
      <Button
        type="button"
        onClick={onCancel}
        disabled={saving}
        variant="outline"
        tone="neutral"
        size="sm"
      >
        Cancel
      </Button>
      <Button
        type="button"
        onClick={onSave}
        disabled={saving || value.trim().length === 0}
        loading={saving}
        variant="solid"
        tone="accent"
        size="sm"
      >
        Save changes
      </Button>
    </div>
  </div>
);
