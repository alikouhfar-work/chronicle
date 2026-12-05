import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { CommentContent } from '@/features/comments/components/CommentContent';

describe('CommentContent mention styling', () => {
  it('marks a mention of someone the viewer follows', () => {
    render(<CommentContent content="Great take @alice" followedHandles={new Set(['alice'])} />);

    const chip = screen.getByText('@alice');
    expect(chip.getAttribute('data-followed')).toBe('true');
    // The followed chip is visually distinct, not just labelled.
    expect(chip.className).toContain('bg-accent-bright/25');
    expect(chip.textContent).toContain('(you follow)');
  });

  it('leaves unfollowed mentions with the neutral chip', () => {
    render(<CommentContent content="Great take @bob" followedHandles={new Set(['alice'])} />);

    const chip = screen.getByText('@bob');
    expect(chip.getAttribute('data-followed')).toBeNull();
    expect(chip.className).toContain('bg-accent-bright/15');
    expect(chip.textContent).not.toContain('(you follow)');
  });

  it('renders every mention neutral when the viewer follows nobody', () => {
    render(<CommentContent content="@alice and @bob" />);

    expect(screen.getByText('@alice').getAttribute('data-followed')).toBeNull();
    expect(screen.getByText('@bob').getAttribute('data-followed')).toBeNull();
  });
});
