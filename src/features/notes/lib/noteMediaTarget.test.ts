import { describe, expect, it } from 'vitest';
import {
  episodeNoteTarget,
  movieNoteTarget,
  showNoteTarget,
  unavailableNoteTarget,
} from './noteMediaTarget';

describe('note media targets', () => {
  it('links a film to its library page and carries its artwork', () => {
    expect(movieNoteTarget(550, 'Fight Club', '/jSziio.jpg')).toEqual({
      mediaTitle: 'Fight Club',
      mediaSubtitle: 'Film',
      mediaHref: '/library/movie/550',
      mediaPosterPath: '/jSziio.jpg',
    });
  });

  it('links a series to its library page and carries its artwork', () => {
    expect(showNoteTarget(1396, 'Breaking Bad', '/bb.jpg')).toEqual({
      mediaTitle: 'Breaking Bad',
      mediaSubtitle: 'Series',
      mediaHref: '/library/tv/1396',
      mediaPosterPath: '/bb.jpg',
    });
  });

  it('links an episode through its show, and names the episode in the subtitle', () => {
    expect(
      episodeNoteTarget({
        showTmdbId: 1396,
        showName: 'Breaking Bad',
        episodeId: 'episode-1',
        seasonNumber: 1,
        episodeNumber: 2,
        name: 'Cat’s in the Bag…',
        showPosterPath: '/bb.jpg',
      }),
    ).toEqual({
      mediaTitle: 'Cat’s in the Bag…',
      mediaSubtitle: 'Breaking Bad · S1E2',
      mediaHref: '/library/tv/1396/episode/episode-1',
      // An episode has no poster of its own, so the show's artwork stands in.
      mediaPosterPath: '/bb.jpg',
    });
  });

  it('keeps a note readable but unlinked when the title left the library', () => {
    expect(unavailableNoteTarget()).toEqual({
      mediaTitle: null,
      mediaSubtitle: 'No longer in your library',
      mediaHref: null,
      mediaPosterPath: null,
    });
    expect(movieNoteTarget(550, null, null).mediaHref).toBeNull();
  });

  it('never invents artwork for an untitled note', () => {
    // A note whose title left the library must not point the row at some other
    // poster; the strip falls back to its monogram instead.
    expect(unavailableNoteTarget().mediaPosterPath).toBeNull();
  });
});
