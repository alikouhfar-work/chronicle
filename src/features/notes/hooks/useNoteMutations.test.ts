import { describe, expect, it, vi, beforeEach } from 'vitest';
import { act, renderHook } from '@testing-library/react';

const mocks = vi.hoisted(() => ({
  updateNote: vi.fn(),
  deleteNote: vi.fn(),
  refresh: vi.fn(),
  toastError: vi.fn(),
  toastSuccess: vi.fn(),
}));

vi.mock('@/features/notes/actions/updateNote', () => ({ updateNote: mocks.updateNote }));
vi.mock('@/features/notes/actions/deleteNote', () => ({ deleteNote: mocks.deleteNote }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh: mocks.refresh }) }));
vi.mock('@/shared/lib/toast', () => ({
  toastError: mocks.toastError,
  toastSuccess: mocks.toastSuccess,
}));

import { useNoteMutations } from '@/features/notes/hooks/useNoteMutations';
import type { UserNoteEntry } from '@/features/notes/types';

const note = (overrides: Partial<UserNoteEntry> = {}): UserNoteEntry => ({
  id: 'n1',
  content: 'The original text.',
  createdAt: new Date('2026-11-26T10:00:00Z'),
  updatedAt: new Date('2026-11-26T10:00:00Z'),
  mediaType: 'show',
  tmdbId: 94997,
  mediaTitle: 'House of the Dragon',
  mediaSubtitle: 'Series',
  mediaHref: '/library/tv/94997',
  mediaPosterPath: '/hotd.jpg',
  ...overrides,
});

describe('editing a note', () => {
  beforeEach(() => vi.clearAllMocks());

  it('shows the saved text immediately and asks the server for the real row', async () => {
    mocks.updateNote.mockResolvedValue({ success: true, note: { content: 'Rewritten.' } });

    const { result } = renderHook(() => useNoteMutations());

    await act(async () => {
      await result.current.save('n1', 'Rewritten.');
    });

    // The row the page gave us is a prop from a Server Component; the edit has to
    // survive on its own until the refresh lands, or it reverts before the user
    // sees it.
    expect(result.current.visibleNotes([note()])[0]?.content).toBe('Rewritten.');
    expect(mocks.updateNote).toHaveBeenCalledWith('n1', { content: 'Rewritten.' });
    expect(mocks.refresh).toHaveBeenCalled();
  });

  it('leaves the row alone and reports when the server rejects the edit', async () => {
    mocks.updateNote.mockResolvedValue({ success: false, error: 'Note not found.' });

    const { result } = renderHook(() => useNoteMutations());

    await act(async () => {
      await result.current.save('n1', 'Rewritten.');
    });

    expect(result.current.visibleNotes([note()])[0]?.content).toBe('The original text.');
    expect(mocks.toastError).toHaveBeenCalled();
    expect(mocks.refresh).not.toHaveBeenCalled();
  });

  it('closes the editor only once the save is answered', async () => {
    mocks.updateNote.mockResolvedValue({ success: true, note: { content: 'Rewritten.' } });

    const { result } = renderHook(() => useNoteMutations());

    act(() => result.current.beginEdit('n1'));
    expect(result.current.editingId).toBe('n1');

    await act(async () => {
      await result.current.save('n1', 'Rewritten.');
    });

    expect(result.current.editingId).toBeNull();
  });

  it('refuses to open the editor and the delete dialog on the same row', () => {
    // Both at once means the confirmation is covering the editor it was opened over.
    const { result } = renderHook(() => useNoteMutations());

    act(() => result.current.requestDelete('n1'));
    expect(result.current.confirmingId).toBe('n1');

    act(() => result.current.beginEdit('n1'));

    expect(result.current.editingId).toBe('n1');
    expect(result.current.confirmingId).toBeNull();
  });
});

describe('deleting a note', () => {
  beforeEach(() => vi.clearAllMocks());

  it('removes the row as soon as the delete is confirmed', async () => {
    mocks.deleteNote.mockResolvedValue({ success: true });

    const { result } = renderHook(() => useNoteMutations());

    await act(async () => {
      await result.current.confirmDelete('n1');
    });

    expect(result.current.visibleNotes([note(), note({ id: 'n2' })])).toHaveLength(1);
    expect(mocks.deleteNote).toHaveBeenCalledWith('n1');
    expect(mocks.refresh).toHaveBeenCalled();
  });

  it('puts the row back when the delete fails', async () => {
    // The row must not stay gone: the server refused, so it still exists.
    mocks.deleteNote.mockResolvedValue({ success: false, error: 'Note not found.' });

    const { result } = renderHook(() => useNoteMutations());

    await act(async () => {
      await result.current.confirmDelete('n1');
    });

    expect(result.current.visibleNotes([note()])).toHaveLength(1);
    expect(mocks.toastError).toHaveBeenCalled();
  });

  it('does not delete anything until the confirmation is answered', () => {
    // Asking is not deleting. This is the whole point of the dialog.
    const { result } = renderHook(() => useNoteMutations());

    act(() => result.current.requestDelete('n1'));

    expect(mocks.deleteNote).not.toHaveBeenCalled();
    expect(result.current.visibleNotes([note()])).toHaveLength(1);
  });
});
