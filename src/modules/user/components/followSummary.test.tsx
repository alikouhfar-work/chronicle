import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { FollowSummary } from './FollowSummary';

describe('FollowSummary', () => {
  it('shows both counts and links each row to the public profile', () => {
    render(<FollowSummary username="demo" counts={{ followers: 3, following: 2 }} />);

    expect(screen.getByText('Followers')).toBeTruthy();
    expect(screen.getByText('Following')).toBeTruthy();
    expect(screen.getByText('3')).toBeTruthy();
    expect(screen.getByText('2')).toBeTruthy();

    const links = screen.getAllByRole('link');
    expect(links).toHaveLength(2);
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/user/demo#followers',
      '/user/demo#following',
    ]);
  });

  it('renders plain rows while the account has no handle to link to', () => {
    render(<FollowSummary username={null} counts={{ followers: 0, following: 0 }} />);

    expect(screen.queryAllByRole('link')).toHaveLength(0);
    expect(screen.getByText('Followers')).toBeTruthy();
    expect(screen.getByText('Following')).toBeTruthy();
  });
});
