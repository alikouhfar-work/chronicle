import { beforeEach, describe, expect, it, vi } from 'vitest';
import { resetSearchRateLimit } from '@/features/user/lib/searchRateLimit';

const mocks = vi.hoisted(() => ({
  findMany: vi.fn(),
  findFollows: vi.fn(),
  requireUserId: vi.fn(),
}));

vi.mock('@/infra/db/prisma', () => ({
  prisma: { user: { findMany: mocks.findMany }, follow: { findMany: mocks.findFollows } },
}));
vi.mock('@/infra/tmdb/forUser', () => ({ requireUserId: mocks.requireUserId }));

import { searchUsers } from '@/features/user/actions/searchUsers';

describe('searchUsers', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetSearchRateLimit();
    mocks.requireUserId.mockResolvedValue(`search-user-${crypto.randomUUID()}`);
    mocks.findMany.mockResolvedValue([]);
    mocks.findFollows.mockResolvedValue([]);
  });

  it('requires authentication', async () => {
    mocks.requireUserId.mockRejectedValue(new Error('Unauthorized'));

    const result = await searchUsers('ali');

    expect(result).toEqual({ ok: false, error: 'Authentication required.' });
    expect(mocks.findMany).not.toHaveBeenCalled();
  });

  it('requires two query characters and searches case-insensitive username prefixes', async () => {
    mocks.findMany.mockResolvedValue([
      { id: 'user-1', username: 'alice', name: 'Alice', image: null },
    ]);

    const short = await searchUsers('a');
    const result = await searchUsers('Al');

    expect(short.ok).toBe(false);
    expect(result).toEqual({
      ok: true,
      users: [{ id: 'user-1', username: 'alice', name: 'Alice', image: null, isFollowed: false }],
    });
    expect(mocks.findMany).toHaveBeenCalledWith({
      where: { username: { startsWith: 'Al', mode: 'insensitive' } },
      select: { id: true, username: true, name: true, image: true },
      orderBy: { username: 'asc' },
      take: 8,
    });
  });

  it('marks the suggestions the viewer already follows', async () => {
    mocks.findMany.mockResolvedValue([
      { id: 'user-1', username: 'alice', name: 'Alice', image: null },
      { id: 'user-2', username: 'alina', name: 'Alina', image: null },
    ]);
    mocks.findFollows.mockResolvedValue([{ followingId: 'user-2' }]);

    const result = await searchUsers('ali');

    expect(result).toEqual({
      ok: true,
      users: [
        { id: 'user-1', username: 'alice', name: 'Alice', image: null, isFollowed: false },
        { id: 'user-2', username: 'alina', name: 'Alina', image: null, isFollowed: true },
      ],
    });
    expect(mocks.findFollows).toHaveBeenCalledWith({
      where: { followerId: expect.any(String), followingId: { in: ['user-1', 'user-2'] } },
      select: { followingId: true },
    });
  });

  it('drops accounts without a handle, because a mention needs one', async () => {
    mocks.findMany.mockResolvedValue([
      { id: 'user-1', username: null, name: 'No Handle', image: null },
      { id: 'user-2', username: 'alina', name: 'Alina', image: null },
    ]);

    const result = await searchUsers('ali');

    expect(result).toEqual({
      ok: true,
      users: [{ id: 'user-2', username: 'alina', name: 'Alina', image: null, isFollowed: false }],
    });
    expect(mocks.findFollows).toHaveBeenCalledWith({
      where: { followerId: expect.any(String), followingId: { in: ['user-2'] } },
      select: { followingId: true },
    });
  });

  it('limits results to eight and rate-limits each authenticated user', async () => {
    const userId = `rate-limited-${crypto.randomUUID()}`;
    mocks.requireUserId.mockResolvedValue(userId);
    mocks.findMany.mockResolvedValue(Array.from({ length: 8 }, (_, id) => ({ id })));

    let result = await searchUsers('ab');
    for (let attempt = 0; attempt < 30; attempt += 1) {
      result = await searchUsers('ab');
    }

    expect(result).toEqual({ ok: false, error: 'Too many user searches. Try again shortly.' });
    expect(mocks.findMany).toHaveBeenCalledTimes(30);
    expect(mocks.findMany.mock.calls[0]![0]!.take).toBe(8);
  });
});
