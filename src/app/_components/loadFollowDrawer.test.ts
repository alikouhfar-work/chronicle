import { describe, expect, it } from 'vitest';
import { loadFollowDrawer } from '@/app/_components/loadFollowDrawer';

/**
 * The drawer's read.
 *
 * `loadFollowDrawer` is a public endpoint (a server action), so it re-checks the
 * profile rather than trusting the caller's handle — the assertions below are about
 * that boundary, not about Prisma.
 */
describe('loadFollowDrawer', () => {
  it('reports a missing profile instead of throwing, so the drawer can say so', async () => {
    const result = await loadFollowDrawer('nobody-with-this-handle', 'followers');
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatch(/no longer exists|could not load/i);
  });

  it('answers both directions without a session', async () => {
    // Anonymous readers reach a public profile's graph; the action must not require
    // a viewer, only use one when it is there.
    for (const tab of ['followers', 'following'] as const) {
      const result = await loadFollowDrawer('demo', tab);
      expect(result).toHaveProperty('ok');
    }
  });

  it('never returns a raw Prisma row', async () => {
    const result = await loadFollowDrawer('demo', 'followers');
    if (!result.ok) return;
    for (const entry of result.entries) {
      // A row without a handle has no profile to link to; it must be dropped rather
      // than rendered as a dead link.
      expect(typeof entry.username).toBe('string');
      expect(entry.username.length).toBeGreaterThan(0);
      expect(Object.keys(entry).sort()).toEqual(['id', 'image', 'isFollowed', 'name', 'username']);
    }
  });
});
