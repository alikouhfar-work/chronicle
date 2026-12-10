import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NotFoundError } from '@/shared/lib/errors';

const mocks = vi.hoisted(() => ({
  userId: vi.fn(),
  recordRewatch: vi.fn(),
  removeRewatchLog: vi.fn(),
  revalidate: vi.fn(),
}));

vi.mock('@/features/rewatch/services/rewatchService', () => ({
  recordRewatch: mocks.recordRewatch,
  removeRewatchLog: mocks.removeRewatchLog,
}));

vi.mock('@/infra/tmdb/forUser', () => ({
  requireUserId: mocks.userId,
  MissingTmdbTokenError: class extends Error {},
}));

vi.mock('@/shared/lib/revalidate', () => ({ revalidateMediaDetail: mocks.revalidate }));

import { addRewatch } from '@/features/rewatch/actions/addRewatch';
import { removeRewatch } from '@/features/rewatch/actions/removeRewatch';

const MEDIA_ID = 'movie-row-1';
const AT = '2026-11-01T10:00:00.000Z';
const KEY = 'request-key-1';

const recordedResult = {
  mediaType: 'movie' as const,
  mediaId: MEDIA_ID,
  tmdbId: 550,
  rewatchCount: 3,
  logId: 'log-1',
  rewatchedAt: new Date(AT),
};

describe('rewatch write contract', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.userId.mockResolvedValue('user-1');
    mocks.recordRewatch.mockResolvedValue(recordedResult);
    mocks.removeRewatchLog.mockResolvedValue({
      mediaType: 'movie',
      mediaId: MEDIA_ID,
      tmdbId: 550,
      rewatchCount: 2,
      removedLogs: 1,
      undoToken: 'removal-1',
    });
  });

  it('sends the documented command, with its idempotency key, to the service', async () => {
    const result = await addRewatch('movie', MEDIA_ID, AT, KEY);

    expect(result).toMatchObject({ success: true, rewatchCount: 3, logId: 'log-1' });
    expect(mocks.recordRewatch).toHaveBeenCalledWith({
      userId: 'user-1',
      mediaType: 'movie',
      mediaId: MEDIA_ID,
      rewatchedAt: AT,
      clientRequestId: KEY,
    });
  });

  it('maps one failure to one sentence', async () => {
    mocks.recordRewatch.mockRejectedValue(new NotFoundError('Watch target not found'));

    expect(await addRewatch('movie', MEDIA_ID, AT)).toEqual({
      success: false,
      error: 'Watch target not found',
    });
  });

  it('answers an unauthenticated write without touching the service', async () => {
    mocks.userId.mockRejectedValue(new Error('Unauthorized'));

    expect(await addRewatch('movie', MEDIA_ID, AT)).toEqual({
      success: false,
      error: 'Authentication required. Sign in again.',
    });
    expect(mocks.recordRewatch).not.toHaveBeenCalled();
  });

  it('rejects an invalid media type before touching the service', async () => {
    const result = await addRewatch('podcast' as never, MEDIA_ID, AT);

    if (result.success) throw new Error('expected the action to fail');
    expect(result.error).toMatch(/invalid mediaType/i);
    expect(mocks.recordRewatch).not.toHaveBeenCalled();
  });

  it('removes a log through the same id validation', async () => {
    const result = await removeRewatch('log-1');

    expect(result).toMatchObject({ success: true, rewatchCount: 2, undoToken: 'removal-1' });
    expect(mocks.removeRewatchLog).toHaveBeenCalledWith({ userId: 'user-1', logId: 'log-1' });
  });

  it('treats an empty log id as invalid', async () => {
    const result = await removeRewatch('   ');

    expect(result.success).toBe(false);
    expect(mocks.removeRewatchLog).not.toHaveBeenCalled();
  });
});
