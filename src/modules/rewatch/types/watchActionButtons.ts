export type WatchActionOption = 'rewatch' | 'unwatch';

export type WatchActionButtonsProps = {
  /** The noun for this media type: "movie", "episode", "season", "show". */
  noun: string;
  pendingAction: WatchActionOption | null;
  busy: boolean;
  onRewatch: () => void;
  onUnwatch: () => void;
};
