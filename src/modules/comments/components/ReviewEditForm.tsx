import { IconLoader2 } from '@tabler/icons-react';
import { MentionComposerTextarea } from '@/modules/comments/components/MentionComposerTextarea';
import { COMMENT_MAX_LENGTH } from '@/modules/comments/constants';
import type { ReviewEditFormProps } from '@/modules/comments/types/reviewEditForm';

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
      <button
        type="button"
        onClick={onCancel}
        disabled={saving}
        className="apple-pill-btn cursor-pointer border border-line bg-surface-soft px-3.5 py-2 text-xs font-semibold text-ink-secondary hover:bg-surface-soft-hover disabled:cursor-not-allowed disabled:opacity-60"
      >
        Cancel
      </button>
      <button
        type="button"
        onClick={onSave}
        disabled={saving || value.trim().length === 0}
        className="apple-pill-btn cursor-pointer bg-accent px-4 py-2 text-xs font-bold text-ink shadow-card shadow-accent/25 hover:bg-accent-strong disabled:cursor-not-allowed disabled:opacity-60"
      >
        {saving ? <IconLoader2 size={13} className="animate-spin motion-reduce:animate-none" /> : null}
        Save changes
      </button>
    </div>
  </div>
);
