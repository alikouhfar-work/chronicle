import 'server-only';

/**
 * Public facade for the rewatch service. The implementation lives in cohesive
 * modules by verb: reads in `readRewatch`, watch writes in `writeRewatch`,
 * removals in `removeRewatch`/`clearRewatchHistory`, and undo in `undoRewatch`.
 * Every named export here is the surface actions, routes and tests import.
 */
export { getRewatchHistory } from './readRewatch';
export {
  recordEpisodeRangeRewatch,
  recordRewatch,
  updateRewatchLog,
} from './writeRewatch';
export { removeRewatchLog } from './removeRewatch';
export {
  clearEpisodeWatchHistory,
  clearMovieWatchHistory,
  clearSeasonWatchHistory,
  clearShowWatchHistory,
} from './clearRewatchHistory';
export { purgeExpiredRemovals, restoreWatchRemoval } from './undoRewatch';
