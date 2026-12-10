import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Textarea } from './Textarea';

/**
 * The multi-line field's contract: it shares the one-line field's box, so the
 * substrate, boundary and error treatment cannot drift between them, and a caller
 * can still override the box.
 */
describe('Textarea', () => {
  it('renders a native textarea inside the shared control box', () => {
    render(<Textarea aria-label="Note" defaultValue="Watched twice" />);

    const textarea = screen.getByRole('textbox', { name: 'Note' });
    expect(textarea).toHaveValue('Watched twice');
    expect(textarea).toBeInstanceOf(HTMLTextAreaElement);
    expect(textarea.parentElement).toHaveClass('input-box');
  });

  it('never renders a pill', () => {
    render(<Textarea aria-label="Note" />);

    expect(screen.getByRole('textbox').parentElement?.className).not.toMatch(/rounded-pill/);
  });

  it('carries the variant modifier and the danger boundary when invalid', () => {
    const { unmount } = render(<Textarea aria-label="Note" variant="soft" />);
    expect(screen.getByRole('textbox').parentElement).toHaveClass('input-box--soft');
    unmount();

    render(<Textarea aria-label="Note" invalid />);
    const textarea = screen.getByRole('textbox');
    expect(textarea.parentElement).toHaveClass('input-box--invalid');
    expect(textarea).toHaveAttribute('aria-invalid', 'true');
  });

  it('keeps the height with the content, not the scale', () => {
    // A fixed height class would clip a composer; only padding and the shared type
    // register come from `size`.
    render(<Textarea aria-label="Note" size="lg" rows={4} />);

    const box = screen.getByRole('textbox').parentElement as HTMLElement;
    expect(box.className).not.toMatch(/input-box--(sm|md|lg)\b/);
    expect(box).toHaveClass('input-type--lg');
  });

  it('lets the caller style the box and the textarea separately', () => {
    render(
      <Textarea
        aria-label="Note"
        className="custom-box"
        textareaClassName="custom-area"
        textareaStyle={{ letterSpacing: 1 }}
      />,
    );

    const textarea = screen.getByRole('textbox');
    expect(textarea.parentElement).toHaveClass('custom-box');
    expect(textarea).toHaveClass('custom-area');
    expect(textarea.style.letterSpacing).toBe('1px');
  });

  it('forwards the ref and native attributes', () => {
    const ref = { current: null as HTMLTextAreaElement | null };
    render(<Textarea aria-label="Note" ref={ref} maxLength={40} disabled />);

    const textarea = screen.getByRole('textbox');
    expect(ref.current).toBe(textarea);
    expect(textarea).toBeDisabled();
    expect(textarea).toHaveAttribute('maxlength', '40');
  });
});
