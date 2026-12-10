import { ButtonLink } from '@/shared/ui/ButtonLink';
import {
  IconAlertCircle,
  IconBookmark,
  IconCompass,
  IconLayoutDashboard,
  IconQuestionMark,
} from '@tabler/icons-react';

const NotFound = () => {
  return (
    <div className="min-h-screen bg-canvas font-sans antialiased flex items-center justify-center px-4 py-12">
      <div className="glass-panel relative overflow-hidden rounded-card border border-line p-8 text-center sm:p-12 w-full max-w-2xl">
        {/* Ambient atmospheric lighting */}
        <div className="pointer-events-none absolute -top-12 left-1/2 h-96 w-96 -translate-x-1/2 rounded-pill bg-accent/15 blur-3xl" />
        <div className="pointer-events-none absolute right-10 -bottom-16 h-80 w-80 rounded-pill bg-accent/10 blur-3xl" />
        <div className="pointer-events-none absolute top-1/2 left-4 h-40 w-40 rounded-pill bg-danger-soft blur-2xl" />

        <div className="relative z-10 mx-auto max-w-xl space-y-6">
          {/* Animated Glowing Icon Glyph */}
          <div className="relative inline-flex items-center justify-center">
            <div className="group flex h-24 w-24 items-center justify-center rounded-card border border-line bg-gradient-to-br from-accent/30 via-surface-raised/80 to-accent/30 shadow-panel ring-1 ring-line backdrop-blur-xl sm:h-28 sm:w-28">
              <IconQuestionMark className="h-12 w-12 text-accent-ink transition-transform duration-300 group-hover:scale-110 sm:h-14 sm:w-14" />
            </div>
            <div className="absolute -inset-2 -z-10 rounded-card bg-gradient-to-r from-accent-bright/20 to-accent/20 blur-xl" />
          </div>

          {/* Heading & Reason */}
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 rounded-pill border border-accent-line bg-accent-bright/10 px-3 py-1 text-xs font-semibold text-accent-ink">
              <IconAlertCircle size={13} className="text-accent-ink" />
              <span>Page Not Found</span>
            </div>

            <h1 className="text-2xl leading-tight font-extrabold tracking-tight text-ink sm:text-4xl">
              404 - Not Found
            </h1>

            <p className="mx-auto max-w-lg text-sm leading-relaxed font-normal text-ink-muted sm:text-base">
              The page you&apos;re looking for doesn&apos;t exist or has been moved. It might have been removed,
              renamed, or the URL might be mistyped.
            </p>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <ButtonLink
              id="not-found-dashboard-btn"
              href="/"
              prefetch
              variant="solid"
              tone="accent"
              size="md"
              icon={<IconLayoutDashboard size={15} />}
            >
              Go to Dashboard
            </ButtonLink>

            <ButtonLink
              id="not-found-library-btn"
              href="/library"
              prefetch
              variant="soft"
              tone="neutral"
              size="md"
              icon={<IconBookmark size={15} className="text-accent-ink" />}
            >
              Browse Library
            </ButtonLink>

            <ButtonLink
              id="not-found-search-btn"
              href="/library"
              prefetch
              variant="soft"
              tone="neutral"
              size="md"
              icon={<IconCompass size={15} className="text-ink-muted" />}
            >
              Search Catalog
            </ButtonLink>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
