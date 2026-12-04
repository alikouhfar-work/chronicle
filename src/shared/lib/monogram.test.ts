import { describe, expect, it } from 'vitest';
import { getMonogram, getMonogramClass, getMonogramFamily, getMonogramLetter } from '@/shared/lib/monogram';

describe('getMonogram', () => {
  it('takes the first letter of the first two words', () => {
    expect(getMonogram('Guest User')).toBe('GU');
  });

  it('takes two letters from a single-word name', () => {
    // The rule `createMonogram` established for review cards, kept so a person is
    // drawn the same way in an avatar and in a review byline.
    expect(getMonogram('demo')).toBe('DE');
    expect(getMonogram('Zendaya')).toBe('ZE');
  });

  it('skips honorifics', () => {
    expect(getMonogram('Dr Strange')).toBe('ST');
  });

  it('takes first and last of a longer name', () => {
    expect(getMonogram('  Ada   Lovelace  Byron ')).toBe('AB');
  });

  it('falls back to ? for a nameless account', () => {
    expect(getMonogram(null)).toBe('?');
    expect(getMonogram('   ')).toBe('?');
  });
});

describe('getMonogramFamily', () => {
  it('is deterministic for the same name', () => {
    expect(getMonogramFamily('Guest')).toBe(getMonogramFamily('Guest'));
  });

  it('always lands in 0-6', () => {
    for (const name of ['Guest', 'demo', 'Ada Lovelace', 'Zoe', '', 'Ω']) {
      const family = getMonogramFamily(name);
      expect(family).toBeGreaterThanOrEqual(0);
      expect(family).toBeLessThanOrEqual(6);
    }
  });

  it('separates different names', () => {
    // The point of seven families: a community list must not look like one row
    // repeated. If this ever collapses, the list is unreadable.
    const families = new Set(['Ada', 'Bo', 'Cy', 'Dee', 'Eli', 'Fay', 'Gus'].map(getMonogramFamily));
    expect(families.size).toBeGreaterThan(1);
  });
});

describe('getMonogramClass', () => {
  it('gives the account a page is about the hero treatment', () => {
    expect(getMonogramClass('Guest', true)).toBe('monogram-hero');
  });

  it('gives everyone else a stable family', () => {
    // The regression this prevents: the profile rail passed `hero` and the
    // settings masthead did not, so one account rendered in two colours.
    expect(getMonogramClass('Guest')).toBe(`monogram-${getMonogramFamily('Guest')}`);
    expect(getMonogramClass('Guest')).not.toBe('monogram-hero');
  });
});

describe('getMonogramLetter', () => {
  it('takes exactly one letter', () => {
    expect(getMonogramLetter('demo')).toBe('D');
    expect(getMonogramLetter('Ada Lovelace')).toBe('A');
  });

  it('matches the first letter of the full pair', () => {
    for (const name of ['Guest', 'Zendaya', 'Dr Strange']) {
      expect(getMonogramLetter(name)).toBe(getMonogram(name).slice(0, 1));
    }
  });

  it('falls back to ? for a nameless account', () => {
    expect(getMonogramLetter(null)).toBe('?');
  });
});
