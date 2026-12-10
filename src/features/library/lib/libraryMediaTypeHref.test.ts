import { describe, expect, it } from 'vitest';
import { buildHref } from '@/features/library/lib/libraryMediaTypeHref';

/**
 * The media-type switch is two addresses, so its href is the whole behaviour: the
 * chosen type plus every filter the page currently carries. A reset here is invisible
 * in the tab strip and shows up as a filtered library suddenly showing everything.
 */
describe('buildHref', () => {
  it('always names the type', () => {
    expect(buildHref('tv', {})).toBe('/library?type=tv');
    expect(buildHref('movie', {})).toBe('/library?type=movie');
  });

  it('carries status, sort and search across the switch', () => {
    expect(buildHref('movie', { status: 'watching', sort: 'title', search: 'dune' })).toBe(
      '/library?type=movie&status=watching&sort=title&search=dune',
    );
  });

  it('drops the defaults and encodes the query', () => {
    expect(buildHref('tv', { status: 'all', sort: 'recent' })).toBe('/library?type=tv');
    expect(buildHref('tv', { search: 'the bear' })).toBe('/library?type=tv&search=the+bear');
  });
});
