export type ErrorStateHeadingLevel = 'h1' | 'h2';

export type ErrorStateProps = {
  /** Defaults to "Something went wrong". */
  title?: string;
  /** Defaults to a neutral, non-technical explanation. */
  description?: string;
  /** Retries the failed render (usually the error boundary's `reset`). */
  onRetry?: () => void;
  backHref?: string;
  backLabel?: string;
  /** Short support reference (Next's error digest); never a stack trace. */
  digest?: string;
  className?: string;
  /**
   * The rank of the heading.
   *
   * `h1` by default, because the surface's real home is `error.tsx`: it replaces
   * the whole document body, so its title IS the page heading. Embedded anywhere
   * that already has a heading — a gallery, a panel, a preview — it must drop to
   * `h2` or the page ships two `h1`s, which is the exact defect the page contract
   * exists to prevent. The level is therefore an axis, not a constant.
   */
  headingLevel?: ErrorStateHeadingLevel;
};
