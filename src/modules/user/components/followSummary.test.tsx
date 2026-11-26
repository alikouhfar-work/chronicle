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
    // No `#fragment`: a cross-page hash is applied before a force-dynamic route
    // streams, so it landed at scroll 0 with the list still far below the fold.
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/user/demo',
      '/user/demo',
    ]);
  });

  it('never puts a fragment in the link', () => {
    render(<FollowSummary username="demo" counts={{ followers: 3, following: 2 }} />);

    for (const link of screen.getAllByRole('link')) {
      expect(link.getAttribute('href')).not.toContain('#');
    }
  });

  it('renders plain rows while the account has no handle to link to', () => {
    render(<FollowSummary username={null} counts={{ followers: 0, following: 0 }} />);

    expect(screen.queryAllByRole('link')).toHaveLength(0);
    expect(screen.getByText('Followers')).toBeTruthy();
    expect(screen.getByText('Following')).toBeTruthy();
  });
});
