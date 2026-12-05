export type ReviewFeedStateProps = {
  status: 'loading' | 'error' | 'ready';
  errorMessage: string | null;
  hasComments: boolean;
  viewerSignedIn: boolean;
  signInHref: string;
  onRetry: () => void;
};
