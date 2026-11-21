/** Props for the flag and the inline form that report a review (WP-19). */
export type CommentReportButtonProps = {
  onOpen: () => void;
  disabled?: boolean;
};

export type CommentReportFormProps = {
  commentId: string;
  onClose: () => void;
  onReported: () => void;
};

/**
 * The one-tap spoiler flag on a review card. Reporting is per reader per review,
 * so the button reports its own state: idle, sending, or done.
 */
export type CommentSpoilerReportButtonProps = {
  commentId: string;
  onReported: () => void;
  /** Hidden once the reader reported this review, or when it is their own. */
  reported?: boolean;
};
