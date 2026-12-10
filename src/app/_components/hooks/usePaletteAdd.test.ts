import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';
import { addMediaAction } from '@/features/library';
import type { PaletteEntry } from '@/features/search';
import { usePaletteAdd } from './usePaletteAdd';

vi.mock('react-hot-toast', () => ({
  default: { custom: vi.fn(), dismiss: vi.fn() },
}));

vi.mock('next/navigation', () => ({
  useRouter: vi.fn(),
}));

vi.mock('@/features/library', () => ({
  addMediaAction: vi.fn(),
}));

const catalogueEntry: PaletteEntry = {
  id: 'media-movie-1',
  kind: 'catalogue',
  group: 'Catalogue',
  title: 'Dune',
  meta: '2021 · Film',
  href: '/library/movie/1',
  tmdbId: 1,
  mediaType: 'movie',
};

const refresh = vi.fn();

describe('usePaletteAdd', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useRouter).mockReturnValue({ refresh } as never);
  });

  it('writes the row to the library and marks it added', async () => {
    vi.mocked(addMediaAction).mockResolvedValue({ success: true });

    const { result } = renderHook(() => usePaletteAdd());

    let added: boolean | undefined;
    await act(async () => {
      added = await result.current.add(catalogueEntry);
    });

    expect(added).toBe(true);
    expect(addMediaAction).toHaveBeenCalledWith({ tmdbId: 1, mediaType: 'movie' });
    expect(result.current.isAdded('media-movie-1')).toBe(true);
    expect(result.current.addingId).toBeNull();
    expect(toast.custom).toHaveBeenCalledTimes(1);
    expect(refresh).toHaveBeenCalled();
  });

  it('reports a failed write without marking the row or navigating', async () => {
    vi.mocked(addMediaAction).mockResolvedValue({ success: false, error: 'TMDB is down.' });

    const { result } = renderHook(() => usePaletteAdd());

    let added: boolean | undefined;
    await act(async () => {
      added = await result.current.add(catalogueEntry);
    });

    expect(added).toBe(false);
    expect(result.current.isAdded('media-movie-1')).toBe(false);
    expect(result.current.addingId).toBeNull();
    expect(toast.custom).toHaveBeenCalledTimes(1);
    expect(refresh).not.toHaveBeenCalled();
  });

  it('ignores a row that is not a media title', async () => {
    const { result } = renderHook(() => usePaletteAdd());

    let added: boolean | undefined;
    await act(async () => {
      added = await result.current.add({ ...catalogueEntry, tmdbId: undefined, mediaType: undefined });
    });

    expect(added).toBe(false);
    expect(addMediaAction).not.toHaveBeenCalled();
  });

  it('spends one request when the same row is submitted twice before the write lands', async () => {
    let settle: (value: { success: true }) => void = () => {};
    vi.mocked(addMediaAction).mockReturnValue(
      new Promise((resolve) => {
        settle = resolve;
      }) as never,
    );

    const { result } = renderHook(() => usePaletteAdd());

    let first: Promise<boolean> = Promise.resolve(false);
    let second: Promise<boolean> = Promise.resolve(false);
    act(() => {
      first = result.current.add(catalogueEntry);
      second = result.current.add(catalogueEntry);
    });

    settle({ success: true });
    await act(async () => {
      await Promise.all([first, second]);
    });

    expect(addMediaAction).toHaveBeenCalledTimes(1);
    expect(result.current.isAdded('media-movie-1')).toBe(true);
  });
});
