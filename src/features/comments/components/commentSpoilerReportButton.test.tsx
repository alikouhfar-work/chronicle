import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  reportComment: vi.fn(),
  toggleFollow: vi.fn(),
}));

vi.mock('@/features/comments/actions/reportComment', () => ({
  reportComment: mocks.reportComment,
}));

import { CommentSpoilerReportButton } from '@/features/comments/components/CommentSpoilerReportButton';

describe('CommentSpoilerReportButton', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.reportComment.mockResolvedValue({ success: true });
  });

  it('reports the spoiler reason and confirms optimistically', async () => {
    const onReported = vi.fn();

    render(<CommentSpoilerReportButton commentId="comment-1" onReported={onReported} />);

    fireEvent.click(screen.getByRole('button', { name: /report this review as an unmarked spoiler/i }));

    // Optimistic: the button retires immediately, before the promise settles.
    expect(screen.getByRole('status').textContent).toMatch(/reporting spoiler/i);

    await waitFor(() => expect(onReported).toHaveBeenCalledTimes(1));
    expect(mocks.reportComment).toHaveBeenCalledWith({
      commentId: 'comment-1',
      reason: 'spoiler',
    });
  });

  it('reports the same spoiler reason for an already-flagged review', async () => {
    mocks.reportComment.mockResolvedValue({ success: true, alreadyReported: true });

    render(<CommentSpoilerReportButton commentId="comment-2" onReported={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: /report this review as an unmarked spoiler/i }));

    await waitFor(() =>
      expect(mocks.reportComment).toHaveBeenCalledWith({ commentId: 'comment-2', reason: 'spoiler' }),
    );
  });

  it('puts the button back when the report fails', async () => {
    mocks.reportComment.mockResolvedValue({ success: false, error: 'Nope.' });
    const onReported = vi.fn();

    render(<CommentSpoilerReportButton commentId="comment-3" onReported={onReported} />);
    fireEvent.click(screen.getByRole('button', { name: /report this review as an unmarked spoiler/i }));

    await waitFor(() =>
      expect(
        screen.getByRole('button', { name: /report this review as an unmarked spoiler/i }),
      ).toBeTruthy(),
    );
    expect(onReported).not.toHaveBeenCalled();
  });

  it('starts retired when the reader already reported this review', () => {
    render(<CommentSpoilerReportButton commentId="comment-4" onReported={vi.fn()} reported />);

    expect(screen.getByText(/spoiler reported/i)).toBeTruthy();
    expect(screen.queryByRole('button')).toBeNull();
  });
});
