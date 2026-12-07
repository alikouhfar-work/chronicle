export type NoteTimestampProps = {
  value: Date;
  /** Optional positioning; the component owns the type voice, not the layout. */
  className?: string;
  /** The exact instant, for a hover when the relative phrasing is too coarse. */
  title?: string;
};
