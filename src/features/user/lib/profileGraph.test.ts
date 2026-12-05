import { describe, expect, it } from 'vitest';
import { profileGraphHref, buildProfileGraphCounts } from './profileGraph';

describe('profileGraphHref', () => {
  it('builds one address per direction', () => {
    expect(profileGraphHref('demo', 'followers')).toBe('/user/demo/followers');
    expect(profileGraphHref('demo', 'following')).toBe('/user/demo/following');
  });

  it('encodes a handle rather than trusting it in a path', () => {
    expect(profileGraphHref('a b', 'followers')).toBe('/user/a%20b/followers');
  });
});

describe('buildProfileGraphCounts', () => {
  it('carries both counts and both hrefs from one handle', () => {
    const graph = buildProfileGraphCounts('demo', { followers: 0, following: 1 });

    expect(graph).toEqual({
      followers: 0,
      following: 1,
      followersHref: '/user/demo/followers',
      followingHref: '/user/demo/following',
    });
  });

  it('never transposes the directions', () => {
    const graph = buildProfileGraphCounts('demo', { followers: 128, following: 34 });

    expect(graph.followersHref).toContain('followers');
    expect(graph.followingHref).toContain('following');
    expect(graph.followers).toBe(128);
    expect(graph.following).toBe(34);
  });
});
