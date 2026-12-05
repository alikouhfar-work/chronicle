import { describe, expect, it } from 'vitest';
import { formatJoinedLabel, formatMemberFor } from './formatJoinedLabel';

const at = (iso: string) => new Date(iso);

describe('formatJoinedLabel', () => {
  it('renders a short month and the year', () => {
    expect(formatJoinedLabel(new Date('2026-11-24T23:30:00.000Z'))).toBe('Nov 2026');
  });

  it('reads the date in UTC so a late-evening timestamp cannot roll the month', () => {
    expect(formatJoinedLabel(new Date('2026-10-31T23:59:00.000Z'))).toBe('Oct 2026');
  });
});

describe('formatMemberFor', () => {
  it('counts whole months', () => {
    expect(formatMemberFor(at('2026-10-04T00:00:00Z'), at('2026-12-04T00:00:00Z'))).toBe(
      '2 months',
    );
  });

  it('uses the singular for one month', () => {
    expect(formatMemberFor(at('2026-11-04T00:00:00Z'), at('2026-12-04T00:00:00Z'))).toBe(
      '1 month',
    );
  });

  it('returns null under a month instead of "0 months"', () => {
    expect(formatMemberFor(at('2026-12-01T00:00:00Z'), at('2026-12-04T00:00:00Z'))).toBeNull();
  });

  it('rolls years into a y/m pair', () => {
    expect(formatMemberFor(at('2024-03-04T00:00:00Z'), at('2026-12-04T00:00:00Z'))).toBe('2y 9m');
  });

  it('drops a zero remainder', () => {
    expect(formatMemberFor(at('2024-12-04T00:00:00Z'), at('2026-12-04T00:00:00Z'))).toBe(
      '2 years',
    );
  });

  it('does not go negative for a future join date', () => {
    expect(formatMemberFor(at('2027-01-04T00:00:00Z'), at('2026-12-04T00:00:00Z'))).toBeNull();
  });
});
