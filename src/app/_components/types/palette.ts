import type { PaletteEntry } from '@/features/search';

/** What `usePaletteSearch` exposes to the palette. */
export type UsePaletteSearchResult = {
  query: string;
  setQuery: (value: string) => void;
  entries: PaletteEntry[];
  loading: boolean;
  error: string | null;
  /** True once a non-empty query has produced zero rows. */
  empty: boolean;
};

export type UsePaletteKeyboardParams = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  entries: PaletteEntry[];
  onSelect: (entry: PaletteEntry) => void;
};

export type UsePaletteKeyboardResult = {
  activeIndex: number;
  setActive: (index: number) => void;
  inputRef: React.RefObject<HTMLInputElement | null>;
};

export type SearchCommandPaletteProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

/** The mounted palette body's only prop: closing is the caller's state. */
export type PaletteDialogProps = {
  onOpenChange: (open: boolean) => void;
};

export type SearchPaletteRowProps = {
  entry: PaletteEntry;
  active: boolean;
  onHover: () => void;
  onSelect: () => void;
  /** Writes the row's title to the library without leaving the palette. */
  onAdd: () => void;
  /** True while this row's write is in flight. */
  adding: boolean;
  /** True once this run of the palette has added the title. */
  added: boolean;
};

/** What `usePaletteAdd` exposes to the palette. */
export type UsePaletteAddResult = {
  /** Adds a catalogue row; resolves false when the write failed and was toasted. */
  add: (entry: PaletteEntry) => Promise<boolean>;
  /** Id of the row whose write is in flight, if any. */
  addingId: string | null;
  isAdded: (id: string) => boolean;
};

export type SearchPaletteTriggerProps = {
  onOpen: () => void;
};

export type SearchPaletteFooterProps = {
  loading: boolean;
};
