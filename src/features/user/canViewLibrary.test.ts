import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  followFindUnique: vi.fn(),
  followCount: vi.fn(),
}));

vi.mock('@/infra/db/prisma', () => ({
  prisma: {
    follow: { findUnique: mocks.followFindUnique, count: mocks.followCount },
  },
}));

import { canViewLibrary } from '@/features/user/services/canViewLibrary';

describe('canViewLibrary', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.followFindUnique.mockResolvedValue(null);
    mocks.followCount.mockResolvedValue(0);
  });

  it('always lets the owner read their own library', async () => {
    await expect(canViewLibrary('owner', 'PRIVATE', 'owner')).resolves.toBe(true);
    expect(mocks.followFindUnique).not.toHaveBeenCalled();
  });

  it('lets anyone signed in read a public library', async () => {
    await expect(canViewLibrary('owner', 'PUBLIC', 'viewer')).resolves.toBe(true);
    await expect(canViewLibrary('owner', 'PUBLIC', null)).resolves.toBe(true);
    expect(mocks.followFindUnique).not.toHaveBeenCalled();
  });

  it('refuses a private library to everyone else, signed in or not', async () => {
    await expect(canViewLibrary('owner', 'PRIVATE', 'viewer')).resolves.toBe(false);
    await expect(canViewLibrary('owner', 'PRIVATE', null)).resolves.toBe(false);
    expect(mocks.followFindUnique).not.toHaveBeenCalled();
  });

  it('gates a followers-only library on an actual follow edge', async () => {
    await expect(canViewLibrary('owner', 'FOLLOWERS', null)).resolves.toBe(false);

    mocks.followFindUnique.mockResolvedValue({ id: 'edge-1' });
    await expect(canViewLibrary('owner', 'FOLLOWERS', 'viewer')).resolves.toBe(true);

    mocks.followFindUnique.mockResolvedValue(null);
    await expect(canViewLibrary('owner', 'FOLLOWERS', 'viewer')).resolves.toBe(false);

    expect(mocks.followFindUnique).toHaveBeenCalledWith({
      where: { followerId_followingId: { followerId: 'viewer', followingId: 'owner' } },
      select: { id: true },
    });
  });
});
