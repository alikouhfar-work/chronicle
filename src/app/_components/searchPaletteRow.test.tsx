import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { SearchPaletteRow } from './SearchPaletteRow';
import type { PaletteEntry } from '@/features/search';

/**
 * The "Add" chip used to be a `<span>`, so a click on it bubbled to the row and ran
 * the row's open handler — the reported bug was a not-found because the row pointed
 * at a details page the title had no local row for. These assertions pin the chip to
 * a control that adds and nothing else.
 */
const catalogueEntry: PaletteEntry = {
  id: 'media-movie-1',
  kind: 'catalogue',
  group: 'Catalogue',
  title: 'Dune',
  meta: '2021 · Film',
  href: '/library/movie/1',
  posterPath: null,
  tmdbId: 1,
  mediaType: 'movie',
};

const renderRow = (overrides: Partial<React.ComponentProps<typeof SearchPaletteRow>> = {}) => {
  const onAdd = vi.fn();
  const onSelect = vi.fn();

  render(
    <ul>
      <SearchPaletteRow
        entry={catalogueEntry}
        active={false}
        onHover={vi.fn()}
        onSelect={onSelect}
        onAdd={onAdd}
        adding={false}
        added={false}
        {...overrides}
      />
    </ul>,
  );

  return { onAdd, onSelect };
};

describe('SearchPaletteRow', () => {
  it('adds without opening the row when the Add control is clicked', () => {
    const { onAdd, onSelect } = renderRow();

    fireEvent.click(screen.getByRole('button', { name: 'Add Dune to your library' }));

    expect(onAdd).toHaveBeenCalledTimes(1);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('still opens the row when its body is clicked', () => {
    const { onAdd, onSelect } = renderRow();

    fireEvent.click(screen.getByRole('option'));

    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onAdd).not.toHaveBeenCalled();
  });

  it('replaces the Add control with an Added label once the write lands', () => {
    const { onAdd } = renderRow({ added: true });

    expect(screen.queryByRole('button', { name: 'Add Dune to your library' })).toBeNull();
    expect(screen.getByText('Added')).toBeInTheDocument();
    expect(onAdd).not.toHaveBeenCalled();
  });

  it('does not offer Add on a title that is already tracked', () => {
    renderRow({ entry: { ...catalogueEntry, kind: 'tracked', group: 'In your library' } });

    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.getByText('Tracked')).toBeInTheDocument();
  });
});
