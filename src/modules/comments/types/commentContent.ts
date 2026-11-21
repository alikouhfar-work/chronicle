export type CommentContentProps = {
  content: string;
  className?: string;
  /** Lowercase handles the viewer follows; their chips are styled distinctly. */
  followedHandles?: ReadonlySet<string>;
};
