export type LibraryStatusChangeButtonProps = {
  entityId: string;
  entityLabel: 'Show' | 'Movie';
  currentStatus?: string;
  /** The states this entity can be in, in display order. */
  statusFilters: readonly { key: string; title: string }[];
  /** States produced by watching, not by choosing them here. */
  disabledKeys?: readonly string[];
  updateStatus: (id: string, status: string) => Promise<unknown>;
};
