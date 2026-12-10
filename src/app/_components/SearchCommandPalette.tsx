'use client';

import { PaletteDialog } from '@/app/_components/PaletteDialog';
import type { SearchCommandPaletteProps } from '@/app/_components/types/palette';

/**
 * The search surface. There is no search route: ⌘K opens this over whatever the
 * user is already looking at, so reaching a title never costs a navigation.
 *
 * The body is its own component (`PaletteDialog`) and is mounted only while open,
 * so closing discards the query and results. The alternative — keeping it mounted
 * and resetting in an effect — is the stored-then-cleared pattern this codebase
 * has been burned by, and lint rejects it.
 */
export const SearchCommandPalette = ({ open, onOpenChange }: SearchCommandPaletteProps) => {
  if (!open) return null;
  return <PaletteDialog onOpenChange={onOpenChange} />;
};
