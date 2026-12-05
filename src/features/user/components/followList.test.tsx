import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { FollowList } from './FollowList';
import type { FollowListEntry } from '@/features/user/types/followList';

const entry = (index: number): FollowListEntry => ({
  id: `user-${index}`,
  username: `user${index}`,
  name: `User ${index}`,
  image: null,
  isFollowed: index === 1,
  followedAt: new Date(2026, 10, index + 1),
});

describe('FollowList', () => {
  it('caps the initial list at six rows and expands to every entry', () => {
    render(<FollowList kind="followers" entries={Array.from({ length: 9 }, (_, i) => entry(i))} />);

    expect(screen.getAllByRole('link')).toHaveLength(6);
    expect(screen.getByText('Show all 9')).toBeTruthy();

    fireEvent.click(screen.getByText('Show all 9'));

    expect(screen.getAllByRole('link')).toHaveLength(9);
    expect(screen.queryByText('Show all 9')).toBeNull();
  });

  it('marks only the rows the viewer follows', () => {
    render(<FollowList kind="followers" entries={[entry(1), entry(2)]} />);

    const badges = screen.getAllByText('Following');
    expect(badges).toHaveLength(1);
    expect(badges[0]?.closest('a')?.getAttribute('href')).toBe('/user/user1');
  });

  it('drops the tautological badge on your own following list', () => {
    render(<FollowList kind="following" entries={[entry(1)]} isOwner />);

    // The section heading also reads "Following", so assert on the row badge.
    expect(screen.getByRole('link').textContent).not.toContain('Following');
  });

  it('names the owner in the empty state', () => {
    render(<FollowList kind="following" entries={[]} />);

    expect(screen.getByText('This account does not follow anyone yet.')).toBeTruthy();
  });
});
