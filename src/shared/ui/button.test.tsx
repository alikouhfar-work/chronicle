import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { Button } from './Button';
import { IconButton } from './IconButton';

const Star = () => <svg data-testid="glyph" />;

describe('Button', () => {
  it('renders the selected variant, tone and size as component classes', () => {
    render(
      <Button variant="outline" tone="danger" size="sm">
        Delete
      </Button>,
    );

    const button = screen.getByRole('button', { name: 'Delete' });
    expect(button).toHaveClass('btn', 'btn--outline', 'btn--danger', 'btn--sm');
  });

  it('keeps a caller className as the override channel', () => {
    render(<Button className="w-full">Save</Button>);

    expect(screen.getByRole('button', { name: 'Save' })).toHaveClass('btn', 'w-full');
  });

  it('disables itself and reports busy while loading, keeping its label', () => {
    render(
      <Button loading icon={<Star />}>
        Adding to your library
      </Button>,
    );

    const button = screen.getByRole('button', { name: 'Adding to your library' });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
    expect(screen.queryByTestId('glyph')).toBeNull();
  });

  it('places an icon before or after the label', () => {
    const { rerender } = render(
      <Button icon={<span data-testid="lead" />}>Watch</Button>,
    );
    expect(screen.getByRole('button', { name: 'Watch' }).firstElementChild).toBe(
      screen.getByTestId('lead'),
    );

    rerender(
      <Button icon={<span data-testid="tail" />} iconPosition="end">
        Watch
      </Button>,
    );
    expect(screen.getByRole('button', { name: 'Watch' }).lastElementChild).toBe(
      screen.getByTestId('tail'),
    );
  });

  it('passes native behaviour through — type and click', () => {
    let clicked = 0;
    render(
      <Button type="submit" onClick={() => (clicked += 1)}>
        Submit
      </Button>,
    );

    const button = screen.getByRole('button', { name: 'Submit' });
    expect(button).toHaveAttribute('type', 'submit');
    fireEvent.click(button);
    expect(clicked).toBe(1);
  });
});

describe('IconButton', () => {
  it('renders a square control named by its aria-label', () => {
    render(<IconButton aria-label="More actions" icon={<Star />} size="lg" />);

    const button = screen.getByRole('button', { name: 'More actions' });
    expect(button).toHaveClass('btn', 'btn--icon-lg');
    expect(button).toHaveTextContent('');
    expect(screen.getByTestId('glyph')).toBeTruthy();
  });

  it('takes the same variant and tone axes as Button', () => {
    render(
      <IconButton aria-label="Share" icon={<Star />} variant="soft" tone="accent" />,
    );

    expect(screen.getByRole('button', { name: 'Share' })).toHaveClass(
      'btn--soft',
      'btn--accent',
    );
  });

  it('disables itself while loading', () => {
    render(<IconButton aria-label="Saving" icon={<Star />} loading />);

    const button = screen.getByRole('button', { name: 'Saving' });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
  });
});
