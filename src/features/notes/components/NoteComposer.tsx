'use client';

import { useState } from 'react';
import { NOTE_MAX_LENGTH } from '@/features/notes/constants';
import { Button } from '@/shared/ui/Button';
import { Textarea } from '@/shared/ui/Textarea';
import type { NoteComposerProps } from '@/features/notes/types/personalNotesPanel';

/** Shared create/edit form for private notes. */
export const NoteComposer = ({
  initialValue = '',
  submitting,
  label,
  onSubmit,
  onCancel,
}: NoteComposerProps) => {
  const [value, setValue] = useState(initialValue);
  const canSave = value.trim().length > 0 && !submitting;

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (!canSave) return;
        onSubmit(value.trim());
        if (!onCancel) setValue('');
      }}
      className="space-y-2"
    >
      <label className="sr-only" htmlFor={`note-composer-${label.replace(/\s+/g, '-').toLowerCase()}`}>
        {label}
      </label>
      <Textarea
        id={`note-composer-${label.replace(/\s+/g, '-').toLowerCase()}`}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        maxLength={NOTE_MAX_LENGTH}
        rows={3}
        disabled={submitting}
        placeholder="Write a private note — only you can read it."
        size="lg"
        textareaClassName="leading-relaxed placeholder:text-ink-muted"
      />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-micro text-ink-muted">
          {value.trim().length}/{NOTE_MAX_LENGTH}
        </span>
        <div className="flex items-center gap-2">
          {onCancel && (
            <Button
              type="button"
              onClick={onCancel}
              disabled={submitting}
              variant="outline"
              tone="neutral"
              size="sm"
            >
              Cancel
            </Button>
          )}
          <Button
            type="submit"
            disabled={!canSave}
            loading={submitting}
            variant="solid"
            tone="accent"
            size="sm"
          >
            {label}
          </Button>
        </div>
      </div>
    </form>
  );
};
