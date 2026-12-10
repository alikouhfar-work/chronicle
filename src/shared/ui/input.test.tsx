import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Input } from './Input';
import { INPUT_SIZES, INPUT_VARIANTS } from '@/shared/constants/input';

/**
 * The field's contract.
 *
 * Class names are read only where the *rule* is the assertion (the box is a
 * control-layer default carrying `input-box`; the component never writes a radius
 * or a fill inline, which is what lets `className` override them). Everything
 * about size, slots and the native element is asserted through the DOM.
 *
 * The override rule has a second, static half at the bottom of this file: the
 * reason `className` used to lose was that the defaults sat in the utilities
 * layer, so the stylesheet itself is checked for the components layer. That is the
 * only way to catch it in Vitest, where Tailwind is not compiled at all.
 */
describe('Input', () => {
  it('renders a native input inside the control box', () => {
    render(<Input aria-label="Title" defaultValue="Alien" />);

    const input = screen.getByRole('textbox', { name: 'Title' });
    expect(input).toHaveValue('Alien');
    expect(input.parentElement).toHaveClass('input-box');
  });

  it('never renders a pill', () => {
    render(<Input aria-label="Title" />);

    const box = screen.getByRole('textbox').parentElement;
    expect(box?.className).not.toMatch(/rounded-pill/);
    // The radius belongs to the control-layer default, not to an inline utility.
    expect(box?.className).not.toMatch(/rounded-/);
  });

  it('gives every variant and size its own modifier class', () => {
    for (const variant of INPUT_VARIANTS) {
      const { unmount } = render(<Input aria-label="Title" variant={variant} />);
      expect(screen.getByRole('textbox').parentElement).toHaveClass(`input-box--${variant}`);
      unmount();
    }

    for (const size of INPUT_SIZES) {
      const { unmount } = render(<Input aria-label="Title" size={size} />);
      expect(screen.getByRole('textbox').parentElement).toHaveClass(`input-box--${size}`);
      unmount();
    }
  });

  it('never writes a substrate or boundary inline, so callers can override them', () => {
    // An inline `bg-*`/`border-*` here is the bug this component shipped: it lost
    // to nothing and won over every caller. Both live in the components layer now.
    for (const variant of INPUT_VARIANTS) {
      const { unmount } = render(<Input aria-label="Title" variant={variant} />);
      const className = screen.getByRole('textbox').parentElement?.className ?? '';
      expect(className).not.toMatch(/\bbg-(surface|accent|danger)/);
      expect(className).not.toMatch(/\bborder-(line|danger)/);
      unmount();
    }
  });

  it('marks invalid fields for assistive tech, and with the danger boundary', () => {
    render(<Input aria-label="Title" invalid />);

    const input = screen.getByRole('textbox');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    // The class is the visible half. Asserting only `data-invalid` watched the
    // state land on the element while the boundary stayed neutral — measured in the
    // browser as `rgb(107, 107, 116)` on a field the component called invalid.
    expect(input.parentElement).toHaveClass('input-box--invalid');
  });

  it('renders prefix and suffix slots around the input', () => {
    render(
      <Input
        aria-label="Budget"
        prefix={<span data-testid="p">$</span>}
        suffix={<span data-testid="s">USD</span>}
      />,
    );

    expect(screen.getByTestId('p')).toBeInTheDocument();
    expect(screen.getByTestId('s')).toBeInTheDocument();
    // A suffix is layered over the input's padding, so it must be able to take a click.
    expect(screen.getByTestId('s').parentElement?.className).toMatch(/\[&>\*\]:pointer-events-auto/);
  });

  it('lets the caller style the box and the input separately', () => {
    render(
      <Input
        aria-label="Title"
        className="custom-box"
        style={{ width: 321 }}
        inputClassName="custom-input"
        inputStyle={{ letterSpacing: 2 }}
        defaultValue="Dune"
      />,
    );

    const input = screen.getByRole('textbox');
    const box = input.parentElement as HTMLElement;

    expect(box).toHaveClass('custom-box');
    expect(box.style.width).toBe('321px');
    expect(input).toHaveClass('custom-input');
    expect(input.style.letterSpacing).toBe('2px');
  });

  it('forwards the ref and the native attributes untouched', () => {
    const ref = { current: null as HTMLInputElement | null };
    render(
      <Input
        aria-label="Title"
        ref={ref}
        type="search"
        placeholder="Search"
        disabled
        maxLength={12}
      />,
    );

    const input = screen.getByRole('searchbox');
    expect(ref.current).toBe(input);
    expect(input).toHaveAttribute('placeholder', 'Search');
    expect(input).toBeDisabled();
    expect(input).toHaveAttribute('maxlength', '12');
  });
});

/**
 * The override rule, in the stylesheet.
 *
 * `className` did not work: the box's `bg-surface-sunken` sat in the utilities
 * layer next to the caller's `bg-accent-soft`, and Tailwind decides that collision
 * by its own sort order — measured sunken, with the class present. A unit test
 * cannot compile Tailwind, so the invariant is asserted where it lives: the
 * defaults must be in `components`, which utilities outrank.
 */
describe('control box is a component-layer default', () => {
  const globals = readFileSync(join(process.cwd(), 'src/app/globals.css'), 'utf8');

  it('declares the box and its variants inside @layer components', () => {
    const layer = globals.match(/@layer components \{([\s\S]*?)\n\}/);
    expect(layer).toBeTruthy();

    for (const selector of [
      '.input-box',
      '.input-box--default',
      '.input-box--raised',
      '.input-box--soft',
      '.input-box--sm',
      '.input-box--md',
      '.input-box--lg',
      // The value register lives beside the box so `Textarea` can share it without
      // inheriting the control heights.
      '.input-type--sm',
      '.input-type--md',
      '.input-type--lg',
    ]) {
      expect(layer?.[1]).toContain(selector);
    }
  });

  it('keeps a 3:1 control boundary in every variant', () => {
    const layer = globals.match(/@layer components \{([\s\S]*?)\n\}/)?.[1] ?? '';
    // A variant that swapped the control border for the decorative hairline would
    // be a WCAG 1.4.11 regression and would fail `design.test.ts`'s equivalent rule
    // for inline utilities — this covers the @apply form of the same mistake.
    const variantBlocks = layer.split('.input-box--').slice(1);
    const withBorder = variantBlocks
      .filter((block) => block.includes('border'))
      .filter((block) => !/^invalid/.test(block));
    expect(withBorder.length).toBeGreaterThan(0);
    for (const block of withBorder) {
      expect(block).toContain('border-line-control');
      expect(block).not.toMatch(/border-line(?!-)/);
    }
  });

  it('declares the invalid boundary after the variants it must override', () => {
    // These rules have identical specificity, so source order decides. Declared
    // before the variants, `border-danger/40` lost to `border-line-control` and an
    // invalid field measured a neutral grey edge — with the class present, the
    // attribute set, and every class-name assertion green. Reading the computed
    // border colour is what caught it; this keeps the order from being "tidied".
    const layer = globals.match(/@layer components \{([\s\S]*?)\n\}/)?.[1] ?? '';
    const at = (selector: string): number => layer.indexOf(selector);

    expect(at('.input-box--invalid')).toBeGreaterThan(at('.input-box--default'));
    expect(at('.input-box--invalid')).toBeGreaterThan(at('.input-box--raised'));
    expect(at('.input-box--invalid')).toBeGreaterThan(at('.input-box--soft'));
  });
});
