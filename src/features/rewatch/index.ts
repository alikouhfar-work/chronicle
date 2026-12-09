export { RewatchButton } from './components/RewatchButton';
export { RewatchHistoryButton } from './components/RewatchHistoryButton';
export { RewatchHistoryModal } from './components/RewatchHistoryModal';
export { WatchActionModal } from './components/WatchActionModal';

export type {
  AddRewatchActionResult,
  GetRewatchHistoryActionResult,
  RemoveRewatchActionResult,
  RewatchHistoryEntry,
  RewatchMediaType,
} from './types/rewatch';

/**
 * Barrel — the feature's public surface (Constitution Article III.2).
 *
 * Everything below is what code OUTSIDE `src/features/rewatch/` may import; this file
 * is the only legal entry point, and calling code must never deep-import an internal
 * file. The list was derived from real call sites, so it is the exported capability
 * set rather than the whole module, and internals stay unexported on purpose. Add a
 * re-export here only when a genuine external consumer needs it.
 */
export { addRewatch } from './actions/addRewatch';
export { addEpisodeRangeRewatch } from './actions/addEpisodeRangeRewatch';
export { REWATCH_UNDO_WINDOW_MS } from './lib/removalPayload';
export { SEASON_REWATCH_THRESHOLDS, describeSeasonRewatch } from './lib/seasonRewatch';
export { parseRewatchLogId, parseRewatchWriteCommand, readRewatchWriteFields, toRewatchFailure, toRewatchRemoveFailure } from './lib/writeContract';
