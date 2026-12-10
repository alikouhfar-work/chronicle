import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { Tabs } from './Tabs';
import { TabNav } from './TabNav';

const ITEMS = [
  { id: 'shows', label: 'Series', count: 6 },
  { id: 'movies', label: 'Films', count: 2 },
  { id: 'notes', label: 'Notes' },
] as const;

describe('Tabs', () => {
  it('renders a borderless tablist with the active tab selected', () => {
    render(<Tabs items={ITEMS} value="shows" onChange={vi.fn()} ariaLabel="Shelf" />);

    expect(screen.getByRole('tablist', { name: 'Shelf' })).toBeInTheDocument();
    expect(screen.getAllByRole('tab')).toHaveLength(3);
    expect(screen.getByRole('tab', { name: /series/i })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: /films/i })).toHaveAttribute('aria-selected', 'false');
    // Roving tabindex: only the active tab is reachable with Tab.
    expect(screen.getByRole('tab', { name: /series/i })).toHaveAttribute('tabindex', '0');
    expect(screen.getByRole('tab', { name: /films/i })).toHaveAttribute('tabindex', '-1');
  });

  it('never draws a tab or its counter as a pill', () => {
    render(<Tabs items={ITEMS} value="shows" onChange={vi.fn()} ariaLabel="Shelf" />);
    const count = screen.getByText('6');

    expect(count.className).not.toContain('rounded-pill');

    // A pill would make the two tabs read as two buttons that happen to sit
    // together. The active state itself is `aria-selected`, asserted above.
    const tab = screen.getByRole('tab', { name: /series/i });
    expect(tab.className).not.toContain('rounded-pill');
  });

  it('selects on click', () => {
    const onChange = vi.fn();
    render(<Tabs items={ITEMS} value="shows" onChange={onChange} ariaLabel="Shelf" />);

    fireEvent.click(screen.getByRole('tab', { name: /films/i }));
    expect(onChange).toHaveBeenCalledWith('movies');
  });

  it('wraps with arrow keys and jumps with Home/End', () => {
    const onChange = vi.fn();
    render(<Tabs items={ITEMS} value="shows" onChange={onChange} ariaLabel="Shelf" />);
    const tablist = screen.getByRole('tablist', { name: 'Shelf' });

    fireEvent.keyDown(tablist, { key: 'ArrowRight' });
    expect(onChange).toHaveBeenLastCalledWith('movies');

    fireEvent.keyDown(tablist, { key: 'ArrowLeft' });
    expect(onChange).toHaveBeenLastCalledWith('notes');

    fireEvent.keyDown(tablist, { key: 'End' });
    expect(onChange).toHaveBeenLastCalledWith('notes');

    fireEvent.keyDown(tablist, { key: 'Home' });
    expect(onChange).toHaveBeenLastCalledWith('shows');
  });

  it('renders the link strip with aria-current on the active address', () => {
    render(
      <TabNav
        ariaLabel="Library media type"
        activeId="tv"
        items={[
          {
            id: 'tv',
            label: 'TV Series',
            iconNode: <span aria-hidden>tv</span>,
            href: '/library?type=tv',
          },
          { id: 'movie', label: 'Movies', href: '/library?type=movie' },
        ]}
      />,
    );

    const nav = screen.getByRole('navigation', { name: 'Library media type' });
    const links = within(nav).getAllByRole('link');
    const tv = links[0];
    const movie = links[1];

    expect(links).toHaveLength(2);
    expect(tv).toHaveAttribute('aria-current', 'page');
    expect(tv).toHaveAttribute('href', '/library?type=tv');
    expect(movie).not.toHaveAttribute('aria-current');
    // The glyph is inside the active link, so the shared decoration renders it.
    expect(within(tv!).getByText('tv')).toBeTruthy();
  });
});
