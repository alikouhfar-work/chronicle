import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { PageShell } from './PageShell';

/**
 * The page shell's contract. Each assertion here maps to a way the twelve routes
 * disagreed before it existed: five title sizes, two `h1`s on one page, three
 * vertical rhythms, and back links that all claimed "Back to dashboard".
 */

const heading = () => screen.getByRole('heading', { level: 1 });

describe('PageShell', () => {
  it('renders exactly one h1 from the title prop', () => {
    render(
      <PageShell title="Library">
        <p>body</p>
      </PageShell>,
    );

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(heading().textContent).toBe('Library');
  });

  it('refuses a body that contains its own h1 unless it owns the heading', () => {
    // `/settings/profile` shipped two h1s: "Profile" (the page) and "Guest" (the
    // identity header). This makes the second one impossible to re-introduce.
    //
    // The `ownsHeading` half is a static contract, not a runtime one: `countHeadings`
    // cannot see an h1 rendered by a child component, so `pageContract.test.ts`
    // proves a composed hero actually renders one. A runtime assertion here would
    // throw on every correct page.
    const consoleError = console.error;
    console.error = () => {};

    const Broken = () => (
      <PageShell title="Profile">
        <h1>Guest</h1>
      </PageShell>
    );

    expect(() => render(<Broken />)).toThrow(/must not contain one|h1/i);
    console.error = consoleError;
  });

  it('uses the single page rank for every route', () => {
    render(<PageShell title="Notes">body</PageShell>);

    expect(heading().className).toContain('page-title');
    expect(heading().className).not.toContain('page-title--hero');
  });

  it('lets exactly one composed body own the heading, and then does not render one', () => {
    // The dashboard's hero is one panel — artwork, headline, figures — so its h1
    // lives inside that composition. The shell must step aside entirely: no
    // header block above it, and no second h1.
    const { container } = render(
      <PageShell title="Track what you love" ownsHeading>
        <section>
          <h1>Track what you love, effortlessly.</h1>
          <p>Deep breath. Let’s dive into the world of television...</p>
        </section>
      </PageShell>,
    );

    expect(container.querySelectorAll('h1')).toHaveLength(1);
    expect(container.querySelector('header')).toBeNull();
  });

  it('renders no header block when the body owns the heading', () => {
    // The shell must step aside completely: no eyebrow, no title, no description
    // above a composed hero.
    const { container } = render(
      <PageShell title="Dashboard" eyebrow="Hub" description="Copy" ownsHeading>
        <section>body</section>
      </PageShell>,
    );

    expect(container.querySelector('header')).toBeNull();
    expect(container.querySelector('h1')).toBeNull();
  });

  it('renders no back link unless one is given', () => {
    render(<PageShell title="Dashboard">body</PageShell>);

    expect(screen.queryByRole('link')).toBeNull();
  });

  it('names the destination on the back link', () => {
    render(
      <PageShell title="House of the Dragon" back={{ href: '/library/tv/94997', label: 'Back to the show' }}>
        body
      </PageShell>,
    );

    const link = screen.getByRole('link');
    expect(link.getAttribute('href')).toBe('/library/tv/94997');
    expect(link.textContent).toContain('Back to the show');
  });

  it('renders the eyebrow and description when given', () => {
    render(
      <PageShell title="Search" eyebrow="Discover" description="Find a title.">
        body
      </PageShell>,
    );

    expect(screen.getByText('Discover')).toBeTruthy();
    expect(screen.getByText('Find a title.')).toBeTruthy();
  });

  it('owns the entry transition so pages cannot set their own', () => {
    const { container } = render(<PageShell title="Notes">body</PageShell>);

    expect(container.querySelector('article')?.className).toContain('animate-fade-in');
  });

  it('caps prose width by default and runs full width when asked', () => {
    const { container, unmount } = render(<PageShell title="Notes">body</PageShell>);
    expect(container.querySelector('article')?.className).toContain('max-w-4xl');
    unmount();

    const wide = render(
      <PageShell title="Library" width="wide">
        body
      </PageShell>,
    );
    expect(wide.container.querySelector('article')?.className).not.toContain('max-w-4xl');
  });

  it('does not declare its own horizontal padding', () => {
    // The app frame in `(main)/layout.tsx` owns the gutter. A shell that added its
    // own `px-*` would double-pad and desynchronise from the header. The pattern
    // is anchored to the real utilities so it does not match the `x-` in `max-w-`.
    const { container } = render(<PageShell title="Notes">body</PageShell>);
    const className = container.querySelector('article')?.className ?? '';

    expect(className).not.toMatch(/\bpx-\d/);
  });

  it('centres the capped column and lets the wide variant span the frame', () => {
    // A `max-w-4xl` block without `mx-auto` hugs the left edge of the 7xl app
    // frame instead of sitting centred in it — the cap only reads as a column if
    // the leftover space is distributed. `wide` already fills the frame, so it
    // must NOT be centred: `mx-auto` there would be a no-op that hides the intent.
    const { container, unmount } = render(<PageShell title="Notes">body</PageShell>);
    const capped = container.querySelector('article')?.className ?? '';
    expect(capped).toContain('max-w-4xl');
    expect(capped).toContain('mx-auto');
    unmount();

    const wide = render(
      <PageShell title="Library" width="wide">
        body
      </PageShell>,
    );
    const spanning = wide.container.querySelector('article')?.className ?? '';
    expect(spanning).not.toContain('max-w-4xl');
    expect(spanning).not.toMatch(/\bmx-auto\b/);
  });
});
