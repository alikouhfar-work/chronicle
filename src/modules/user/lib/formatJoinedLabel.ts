const JOINED_FORMAT: Intl.DateTimeFormatOptions = {
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
};

/**
 * `Oct 2026` for a profile's join date. Formatted server-side with a fixed
 * locale and zone, so the string is identical in every render and cannot
 * disagree with the client during hydration.
 */
export const formatJoinedLabel = (joinedAt: Date): string =>
  new Intl.DateTimeFormat('en-US', JOINED_FORMAT).format(joinedAt);

/**
 * The sheet's full joined line: `Oct 2026 · 2 months`.
 *
 * The duration is derived from a whole-month count rather than from
 * `date-fns`'s calendar distance, so the two halves of the line can never
 * disagree (a "Oct 2026" with a "0 days" is the failure mode). Under one month
 * the second half is dropped rather than printed as "0 months".
 */
export const formatMemberFor = (joinedAt: Date, now: Date = new Date()): string | null => {
  const months =
    (now.getUTCFullYear() - joinedAt.getUTCFullYear()) * 12 +
    (now.getUTCMonth() - joinedAt.getUTCMonth());

  if (months < 1) return null;
  if (months < 12) return `${months} ${months === 1 ? 'month' : 'months'}`;

  const years = Math.floor(months / 12);
  const rest = months % 12;
  return rest === 0
    ? `${years} ${years === 1 ? 'year' : 'years'}`
    : `${years}y ${rest}m`;
};
