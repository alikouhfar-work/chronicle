import { formatDistanceToNow } from 'date-fns';

export const relativeTime = (value: Date): string => {
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? '' : formatDistanceToNow(date, { addSuffix: true });
};
