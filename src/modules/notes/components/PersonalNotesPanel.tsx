'use client';

import { useState } from 'react';
import Link from 'next/link';
import { IconLock, IconMessage, IconPlus } from '@tabler/icons-react';
import { createNote } from '@/modules/notes/actions/createNote';
import { deleteNote } from '@/modules/notes/actions/deleteNote';
import { updateNote } from '@/modules/notes/actions/updateNote';
import { NoteComposer } from '@/modules/notes/components/NoteComposer';
import { NoteRow } from '@/modules/notes/components/NoteRow';
import { NotesRatingSummary } from '@/modules/notes/components/NotesRatingSummary';
import { toNoteView } from '@/modules/notes/lib/toNoteView';
import type { NoteView } from '@/modules/notes/types';
import type { PersonalNotesPanelProps } from '@/modules/notes/types/personalNotesPanel';
import { toastError } from '@/shared/lib/toast';

const STATUS_LABELS: Record<string, string> = {
  PLAN_TO_WATCH: 'Plan to watch',
  WATCHING: 'Watching',
  COMPLETED: 'Completed',
  DROPPED: 'Dropped',
};

/**
 * Personal tab: a rating that stands on its own, plus any number of private
 * notes the viewer can add, edit, and delete.
 */
export const PersonalNotesPanel = ({
  mediaType,
  tmdbId,
  viewer,
  signInHref = '/login',
  rating,
  ratingTargetId,
  trackingStatus,
  rewatchCount,
  initialNotes,
}: PersonalNotesPanelProps) => {
  const [notes, setNotes] = useState<NoteView[]>(initialNotes ?? []);
  const [creating, setCreating] = useState(false);
  const [composerOpen, setComposerOpen] = useState((initialNotes?.length ?? 0) === 0);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!viewer) {
    return (
      <div className="glass-card flex flex-col items-center justify-center gap-3 rounded-card border border-line p-8 py-10 text-center">
        <IconLock size={20} className="text-ink-subtle" />
        <p className="text-sm text-ink-muted">Sign in to see your personal notes.</p>
        <Link
          href={signInHref}
          className="apple-pill-btn bg-accent px-4 py-2 text-xs font-bold text-ink shadow-card shadow-accent/25 hover:bg-accent-strong"
        >
          Sign In
        </Link>
      </div>
    );
  }

  const handleCreate = async (content: string) => {
    setError(null);
    setCreating(true);

    const result = await createNote({ mediaType, tmdbId, content });
    setCreating(false);

    if (!result.success || !result.note) {
      setError(result.error ?? 'Could not save your note.');
      toastError(result.error, 'Couldn’t save note.');
      return;
    }

    setNotes((previous) => [result.note!, ...previous]);
    setComposerOpen(false);
  };

  const handleUpdate = async (noteId: string, content: string) => {
    setError(null);
    setSavingEdit(true);

    const result = await updateNote(noteId, { content });
    setSavingEdit(false);

    if (!result.success || !result.note) {
      setError(result.error ?? 'Could not update your note.');
      toastError(result.error, 'Couldn’t update note.');
      return;
    }

    setNotes((previous) =>
      previous.map((note) => (note.id === noteId ? toNoteView({ ...result.note! }) : note)),
    );
    setEditingId(null);
  };

  const handleDelete = async (noteId: string) => {
    setError(null);
    setDeletingId(noteId);

    const result = await deleteNote(noteId);
    setDeletingId(null);
    setConfirmingId(null);

    if (!result.success) {
      setError(result.error ?? 'Could not delete your note.');
      toastError(result.error, 'Couldn’t delete note.');
      return;
    }

    setNotes((previous) => previous.filter((note) => note.id !== noteId));
  };

  const statusLabel = trackingStatus ? (STATUS_LABELS[trackingStatus] ?? trackingStatus) : null;

  return (
    <div className="glass-card space-y-5 rounded-card border border-line p-6">
      <NotesRatingSummary
        canRate={Boolean(ratingTargetId)}
        mediaType={mediaType}
        ratingTargetId={ratingTargetId ?? null}
        rating={rating ?? null}
        showTracking={mediaType === 'show'}
        statusLabel={statusLabel}
        rewatchCount={rewatchCount ?? null}
      />

      <div className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h5 className="flex items-center gap-2 text-micro font-bold tracking-wider text-ink-muted uppercase">
            <IconMessage size={13} className="text-accent-ink" />
            <span>Private notes</span>
            <span className="text-ink-subtle">({notes.length})</span>
          </h5>
          {!composerOpen && (
            <button
              type="button"
              onClick={() => {
                setComposerOpen(true);
                setEditingId(null);
              }}
              className="apple-pill-btn cursor-pointer bg-accent px-3.5 py-2 text-xs font-bold text-ink shadow-card shadow-accent/25 hover:bg-accent-strong"
            >
              <IconPlus size={13} />
              Add note
            </button>
          )}
        </div>

        {composerOpen && (
          <NoteComposer
            label="Save note"
            submitting={creating}
            onSubmit={(content) => void handleCreate(content)}
            onCancel={notes.length > 0 ? () => setComposerOpen(false) : undefined}
          />
        )}

        {error && (
          <p
            role="alert"
            className="rounded-control border border-danger/30 bg-danger-soft px-3 py-2 text-xs text-danger"
          >
            {error}
          </p>
        )}

        {notes.length === 0 ? (
          <p className="py-3 text-center text-xs text-ink-muted">
            No personal notes yet. Notes are private and you can keep as many as you like.
          </p>
        ) : (
          <ul className="space-y-2.5" aria-live="polite">
            {notes.map((note) => (
              <NoteRow
                key={note.id}
                note={note}
                editing={editingId === note.id}
                deleting={deletingId === note.id}
                confirming={confirmingId === note.id}
                saving={savingEdit}
                onBeginEdit={() => {
                  setEditingId(note.id);
                  setConfirmingId(null);
                }}
                onCancelEdit={() => setEditingId(null)}
                onSave={(content) => void handleUpdate(note.id, content)}
                onDelete={() => void handleDelete(note.id)}
                onRequestConfirm={() => setConfirmingId(note.id)}
              />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default PersonalNotesPanel;
