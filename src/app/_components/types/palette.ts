import type { PaletteEntry } from '@/features/discovery';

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

export type SearchPaletteRowProps = {
  entry: PaletteEntry;
  active: boolean;
  onHover: () => void;
  onSelect: () => void;
};

export type SearchPaletteTriggerProps = {
  onOpen: () => void;
};

export type SearchPaletteFooterProps = {
  loading: boolean;
};
