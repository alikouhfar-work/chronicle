import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { Tabs } from './Tabs';

const ITEMS = [
  { id: 'shows', label: 'Series', count: 6 },
  { id: 'movies', label: 'Films', count: 2 },
  { id: 'notes', label: 'Notes' },
] as const;

describe('Tabs', () => {
  it('renders an underline tablist with the active tab selected', () => {
    render(<Tabs items={ITEMS} value="shows" onChange={vi.fn()} ariaLabel="Shelf" />);

    expect(screen.getByRole('tablist', { name: 'Shelf' })).toBeInTheDocument();
    expect(screen.getAllByRole('tab')).toHaveLength(3);
    expect(screen.getByRole('tab', { name: /series/i })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: /films/i })).toHaveAttribute('aria-selected', 'false');
    // Roving tabindex: only the active tab is reachable with Tab.
    expect(screen.getByRole('tab', { name: /series/i })).toHaveAttribute('tabindex', '0');
    expect(screen.getByRole('tab', { name: /films/i })).toHaveAttribute('tabindex', '-1');
  });

  it('does not draw pills: the count is rounded-xs, not rounded-pill', () => {
    render(<Tabs items={ITEMS} value="shows" onChange={vi.fn()} ariaLabel="Shelf" />);
    const count = screen.getByText('6');

    expect(count.className).toContain('rounded-xs');
    expect(count.className).not.toContain('rounded-pill');
    // The tab itself is an underline, not a filled chip.
    expect(screen.getByRole('tab', { name: /series/i }).className).toContain('border-b-2');
    expect(screen.getByRole('tab', { name: /series/i }).className).not.toContain('rounded-pill');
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
});
