/**
 * One row of a profile's activity spine.
 *
 * Activity is read from the rows that already carry a timestamp — episode
 * watches and film completions — never from an audit log. That means the feed is
 * a truthful sample of what the library records, but it is not exhaustive: the
 * app stores no history for "added to the shelf" or "rated", so those events
 * cannot appear here until a source for them exists.
 */
export type ProfileActivityKind = 'episodes' | 'film' | 'series';

export type ProfileActivityItem = {
  id: string;
  kind: ProfileActivityKind;
  title: string;
  posterPath: string | null;
  /** Episode title for a single watch; the show name is already `title`. */
  episodeLabel: string | null;
  /** `12 of 12 episodes`, `115 minutes`, or a single episode code. */
  detail: string;
  href: string;
  at: Date;
};

export type ProfileActivityProps = {
  items: ProfileActivityItem[];
};
