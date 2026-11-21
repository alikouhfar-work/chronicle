import { format } from 'date-fns';

/**
 * `<input type="datetime-local">` speaks local wall-clock time with no zone.
 * Subtracting the offset before slicing means the field shows the date the user
 * means, not the UTC instant.
 */
export const toDateTimeInputValue = (date: Date = new Date()): string => {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 16);
};

/** Human-readable watch timestamp; unparseable input is shown verbatim. */
export const formatRewatchedAt = (value: string): string => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return format(date, 'MMM d, yyyy • h:mm a');
};
