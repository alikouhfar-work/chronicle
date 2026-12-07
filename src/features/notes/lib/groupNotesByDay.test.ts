import { describe, expect, it } from 'vitest';
import {
  countLabel,
  groupNotesByDay,
  matchesQuery,
  toDayKey,
  toDayLabel,
  toSearchText,
} from '@/features/notes/lib/groupNotesByDay';
import type { UserNoteEntry } from '@/features/notes/types';

const note = (overrides: Partial<UserNoteEntry> = {}): UserNoteEntry => ({
  id: 'n1',
  content: 'Rewatched the pilot twice; the sound design carries the dread.',
  createdAt: new Date('2026-11-26T10:00:00Z'),
  updatedAt: new Date('2026-11-26T10:00:00Z'),
  mediaType: 'show',
  tmdbId: 94997,
  mediaTitle: 'House of the Dragon',
  mediaSubtitle: 'Series',
  mediaHref: '/library/tv/94997',
  mediaPosterPath: '/hotd.jpg',
  ...overrides,
});

describe('grouping notes into a timeline', () => {
  it('groups by calendar day, newest group first, preserving row order', () => {
    const groups = groupNotesByDay([
      note({ id: 'a', createdAt: new Date('2026-11-26T18:00:00Z') }),
      note({ id: 'b', createdAt: new Date('2026-11-26T09:00:00Z') }),
      note({ id: 'c', createdAt: new Date('2026-10-30T12:00:00Z') }),
    ]);

    expect(groups.map((group) => group.key)).toEqual(['2026-11-26', '2026-10-30']);
    expect(groups[0]?.notes.map((entry) => entry.id)).toEqual(['a', 'b']);
    expect(groups[1]?.notes.map((entry) => entry.id)).toEqual(['c']);
  });

  it('keeps two notes on one day in the same group rather than splitting them', () => {
    // The bug this guards: grouping on a raw timestamp instead of a calendar date.
    const morning = note({ id: 'am', createdAt: new Date('2026-11-26T00:30:00Z') });
    const evening = note({ id: 'pm', createdAt: new Date('2026-11-26T23:30:00Z') });

    expect(groupNotesByDay([morning, evening])).toHaveLength(1);
  });

  it('labels the day the way the axis prints it', () => {
    const day = new Date('2026-11-06T00:00:00Z');
    expect(toDayKey(day)).toBe('2026-11-06');
    expect(toDayLabel(day)).toBe('6 Nov 2026');
  });

  it('returns nothing for no notes instead of one empty group', () => {
    // An empty group would render a date heading over an empty list.
    expect(groupNotesByDay([])).toEqual([]);
  });

  it('counts in the singular and the plural', () => {
    expect(countLabel(1)).toBe('1 note');
    expect(countLabel(0)).toBe('0 notes');
    expect(countLabel(3)).toBe('3 notes');
  });
});

describe('matching a note against the filter', () => {
  it('matches the note body', () => {
    expect(matchesQuery(note(), 'sound design')).toBe(true);
  });

  it('matches the title the note belongs to, not only its body', () => {
    // Searching used to hit the content column only, so typing a show's name found
    // nothing unless the name happened to appear in the prose.
    expect(matchesQuery(note({ content: 'Great finale.' }), 'dragon')).toBe(true);
  });

  it('matches an episode through its parent subtitle', () => {
    const episode = note({
      mediaType: 'episode',
      mediaTitle: 'Queen’s Landing',
      mediaSubtitle: 'House of the Dragon · S3E2',
      content: 'Have you all not betrayed your queen?',
    });

    expect(matchesQuery(episode, 'house of the dragon')).toBe(true);
    expect(matchesQuery(episode, 's3e2')).toBe(true);
  });

  it('is case-insensitive and ignores surrounding whitespace', () => {
    expect(matchesQuery(note(), '  SOUND DESIGN  ')).toBe(true);
  });

  it('treats an empty query as a match, so clearing shows everything', () => {
    expect(matchesQuery(note(), '')).toBe(true);
    expect(matchesQuery(note(), '   ')).toBe(true);
  });

  it('finds nothing for a query the note cannot contain', () => {
    expect(matchesQuery(note(), 'zzzz')).toBe(false);
  });

  it('does not let a null title break the search text', () => {
    const orphan = note({ mediaTitle: null, mediaSubtitle: 'No longer in your library' });

    expect(matchesQuery(orphan, 'sound design')).toBe(true);
    expect(toSearchText(orphan)).not.toContain('null');
  });
});
