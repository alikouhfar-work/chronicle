/**
 * The props Next passes to an `error.tsx` boundary.
 *
 * Shared by the three route-level boundaries (root, main, library details) so the
 * shape cannot drift between them; the boundary itself only chooses the copy and
 * the log route.
 */
export type RouteErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};
