import {
  IconBookmark,
  IconDeviceTv,
  IconMovie,
  IconNotes,
  IconUser,
} from '@tabler/icons-react';
import type { PaletteEntryKind } from '@/features/search';

/** The glyph a palette row uses for one kind of result. */
export const PALETTE_ICON_BY_KIND: Record<PaletteEntryKind, typeof IconMovie> = {
  tracked: IconBookmark,
  catalogue: IconDeviceTv,
  person: IconUser,
  user: IconUser,
  destination: IconNotes,
};

/** The header tab's glyph size, shared by the link and its pending spinner. */
export const HEADER_NAV_ICON_SIZE = 14;
