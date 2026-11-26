import { DashboardHeaderWatchStats } from '@/modules/dashboard/components/DashboardHeaderWatchStats';
import { getTrackedShows } from '@/modules/show/services/getTrackedShows';
import { getTrackedMovies } from '@/modules/movie/services/getTrackedMovies';

/**
 * The dashboard's identity band: greeting copy and the watch-stats widget.
 *
 * The page title moved to `PageShell` (`variant="hero"`) — it was an `h2` here
 * while other routes used `h1`, which is the inconsistency `PageShell` exists to
 * end. What stays is the part that is genuinely this screen's own: the stat
 * widget it has to fetch for.
 *
 * The gradient span on "effortlessly." also went: the shell renders a plain
 * title, and a page title that is half gradient-clipped text is exactly the
 * "this came from another app" drift that was reported.
 */
export const DashboardHeader = async () => {
  const [trackedShows, trackedMovies] = await Promise.all([getTrackedShows(), getTrackedMovies()]);

  return (
    <section className="glass-panel relative overflow-hidden rounded-card border border-line p-6 sm:p-8 md:p-10">
      <div className="pointer-events-none absolute top-0 right-1/4 h-96 w-96 rounded-pill bg-accent-bright/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-10 left-10 h-80 w-80 rounded-pill bg-info-soft blur-3xl" />

      <div className="relative z-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <p className="text-sm leading-relaxed font-normal text-ink-muted md:text-base">
            Keep track of series progress, record your movie watches, and stay updated on upcoming
            release seasons.
          </p>
        </div>

        <DashboardHeaderWatchStats trackedShows={trackedShows} trackedMovies={trackedMovies} />
      </div>
    </section>
  );
};
