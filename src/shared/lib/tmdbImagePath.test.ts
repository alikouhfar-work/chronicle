import { describe, expect, it } from 'vitest';
import {
  buildTmdbImageSrc,
  isTmdbImageSegmentSize,
  parseTmdbImageSegments,
} from './tmdbImagePath';

describe('tmdb image path contract', () => {
  it('accepts an allowed size and a hashed filename', () => {
    expect(parseTmdbImageSegments(['w500', '7V0Ebks0GgpKvQ7QbLAIdX5dos4.jpg'])).toEqual({
      size: 'w500',
      file: '7V0Ebks0GgpKvQ7QbLAIdX5dos4.jpg',
    });
    expect(buildTmdbImageSrc('w185', 'abc_1-2.webp')).toBe('/api/images/w185/abc_1-2.webp');
  });

  it('rejects anything that is not exactly one size and one filename', () => {
    expect(parseTmdbImageSegments([])).toBeNull();
    expect(parseTmdbImageSegments(['w500'])).toBeNull();
    expect(parseTmdbImageSegments(['w500', 'a.jpg', 'extra'])).toBeNull();
  });

  it('rejects a size TMDB does not publish', () => {
    expect(parseTmdbImageSegments(['w999', 'a.jpg'])).toBeNull();
    expect(parseTmdbImageSegments(['../w500', 'a.jpg'])).toBeNull();
    expect(isTmdbImageSegmentSize('original')).toBe(true);
    expect(isTmdbImageSegmentSize('huge')).toBe(false);
  });

  it('rejects traversal and foreign extensions before any fetch', () => {
    // The filename becomes part of a URL the server asks for: a slash, a dot-dot or a
    // script extension must never survive parsing.
    expect(parseTmdbImageSegments(['w500', '../secret'])).toBeNull();
    expect(parseTmdbImageSegments(['w500', 'a/b.jpg'])).toBeNull();
    expect(parseTmdbImageSegments(['w500', 'evil.svg'])).toBeNull();
    expect(parseTmdbImageSegments(['w500', 'evil.html'])).toBeNull();
    expect(parseTmdbImageSegments(['w500', ''])).toBeNull();
  });
});
