import { describe, expect, it } from 'vitest';
import { formatJoinedLabel } from './formatJoinedLabel';

describe('formatJoinedLabel', () => {
  it('renders a short month and the year', () => {
    expect(formatJoinedLabel(new Date('2026-11-24T23:30:00.000Z'))).toBe('Nov 2026');
  });

  it('reads the date in UTC so a late-evening timestamp cannot roll the month', () => {
    expect(formatJoinedLabel(new Date('2026-10-31T23:59:00.000Z'))).toBe('Oct 2026');
  });
});
