import { ButtonLink } from '@/shared/ui/ButtonLink';
import { IconAlertTriangle, IconRefresh, IconArrowLeft } from '@tabler/icons-react';
import { clsx } from 'clsx';
import { Button } from '@/shared/ui/Button';
import type { ErrorStateProps } from '@/shared/types/errorState';

/**
 * The user-facing failure surface. Deliberately plain: what happened, a retry,
 * and a way back. Stack traces and diagnostics stay in the server logs; only
 * the digest is shown, and only so support can correlate a report.
 */
export const ErrorState = ({
  title = 'Something went wrong',
  description = 'This page could not be loaded. Your library and reviews are safe — try again, or head back.',
  onRetry,
  backHref = '/library',
  backLabel = 'Back to library',
  digest,
  className,
  headingLevel = 'h1',
}: ErrorStateProps) => {
  const Heading = headingLevel;

  return (
    <div
      role="alert"
      className={clsx(
        'glass-card mx-auto flex w-full max-w-xl flex-col items-center gap-4 rounded-card p-8 text-center sm:p-10',
        className,
      )}
    >
      <div
        aria-hidden
        className="rounded-xs border border-danger/30 bg-danger-soft p-3.5 text-danger"
      >
        <IconAlertTriangle size={28} />
      </div>

      <div className="space-y-2">
        <Heading className="text-xl font-bold tracking-tight text-ink sm:text-2xl">{title}</Heading>
        <p className="mx-auto max-w-md text-sm leading-relaxed text-ink-muted">{description}</p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
        {onRetry ? (
          <Button
            id="error-try-again-btn"
            type="button"
            variant="solid"
            tone="accent"
            size="lg"
            onClick={onRetry}
            icon={<IconRefresh size={16} />}
          >
            <span>Try again</span>
          </Button>
        ) : null}

        <ButtonLink
          href={backHref}
          variant="soft"
          tone="neutral"
          size="lg"
          icon={<IconArrowLeft size={16} />}
        >
          {backLabel}
        </ButtonLink>
      </div>

      {digest ? (
        <p className="font-mono text-micro text-ink-muted select-text">Reference: {digest}</p>
      ) : null}
    </div>
  );
};
