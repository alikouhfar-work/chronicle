import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { ReviewComposer } from './ReviewComposer';
import type { ReviewComposerProps } from '@/features/comments/types/reviewComposer';

vi.mock('@/features/comments/components/MentionComposerTextarea', () => ({
  MentionComposerTextarea: ({
    value,
    onChange,
    disabled,
    placeholder,
  }: {
    value: string;
    onChange: (next: string) => void;
    disabled: boolean;
    placeholder: string;
  }) => (
    <textarea
      aria-label="review body"
      value={value}
      disabled={disabled}
      placeholder={placeholder}
      onChange={(event) => onChange(event.target.value)}
    />
  ),
}));

const baseProps: ReviewComposerProps = {
  viewer: { id: 'u1', username: 'demo', name: 'Demo', image: null },
  content: 'A fine film.',
  onContentChange: vi.fn(),
  mentionIds: new Set<string>(),
  onMentionIdsChange: vi.fn(),
  attachments: [],
  onRemoveAttachment: vi.fn(),
  onSelectFiles: vi.fn(),
  onSubmit: vi.fn(),
  uploading: false,
  submitting: false,
  error: null,
  signInHref: '/login?callbackUrl=%2Flibrary',
};

const renderComposer = (overrides: Partial<ReviewComposerProps> = {}) =>
  render(<ReviewComposer {...baseProps} {...overrides} />);

describe('ReviewComposer', () => {
  it('submits through the handler the parent owns', () => {
    const onSubmit = vi.fn((event: { preventDefault: () => void }) => event.preventDefault());
    renderComposer({ onSubmit });

    fireEvent.click(screen.getByRole('button', { name: /Post review/i }));

    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('disables submission while there is nothing to post', () => {
    renderComposer({ content: '   ' });

    expect(screen.getByRole('button', { name: /Post review/i }).hasAttribute('disabled')).toBe(
      true,
    );
  });

  it('disables submission while an upload is running', () => {
    renderComposer({ uploading: true });

    expect(screen.getByRole('button', { name: /Post review/i }).hasAttribute('disabled')).toBe(
      true,
    );
  });

  it('offers a sign-in link instead of a submit when signed out', () => {
    renderComposer({ viewer: null });

    const link = screen.getByRole('link', { name: /Sign in to post/i });
    expect(link.getAttribute('href')).toBe(baseProps.signInHref);
    expect(screen.queryByRole('button', { name: /Post review/i })).toBeNull();
  });

  it('renders the composer error as an alert', () => {
    renderComposer({ error: 'Only JPEG, PNG, and WebP images are supported.' });

    expect(screen.getByRole('alert').textContent).toContain('Only JPEG, PNG, and WebP');
  });

  it('lists attachments and removes the one the reader picks', () => {
    const onRemoveAttachment = vi.fn();
    renderComposer({
      attachments: [{ id: 'att-1', url: '/a.png', mimeType: 'image/png', sizeBytes: 10 }],
      onRemoveAttachment,
    });

    expect(screen.getByLabelText('Attached images').children).toHaveLength(1);

    fireEvent.click(screen.getByRole('button', { name: 'Remove attachment' }));

    expect(onRemoveAttachment).toHaveBeenCalledWith('att-1');
  });

  it('shows the attachment counter against the cap', () => {
    renderComposer({
      attachments: [{ id: 'att-1', url: '/a.png', mimeType: 'image/png', sizeBytes: 10 }],
    });

    expect(screen.getByText('1/4')).toBeTruthy();
  });
});
