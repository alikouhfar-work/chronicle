const JOINED_FORMAT: Intl.DateTimeFormatOptions = {
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
};

/**
 * `Nov 2026` for a profile's join date. Formatted server-side with a fixed
 * locale and zone, so the string is identical in every render and cannot
 * disagree with the client during hydration.
 */
export const formatJoinedLabel = (joinedAt: Date): string =>
  new Intl.DateTimeFormat('en-US', JOINED_FORMAT).format(joinedAt);
