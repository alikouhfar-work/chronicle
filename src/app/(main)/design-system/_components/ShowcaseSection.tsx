import type { ReactNode } from 'react';

export type ShowcaseSectionProps = {
  id: string;
  index: string;
  title: string;
  description: string;
  children: ReactNode;
};

/**
 * One section of the gallery: a numbered heading, a one-line rule, and a grid of
 * specimens. Sections are the page's `h2` rank — the only `h1` is `PageShell`'s.
 */
export const ShowcaseSection = ({
  id,
  index,
  title,
  description,
  children,
}: ShowcaseSectionProps) => (
  <section id={id} className="scroll-mt-24 space-y-4">
    <div className="flex items-baseline gap-3 border-b border-line pb-3">
      <span className="text-micro font-mono text-ink-subtle tabular-nums">{index}</span>
      <h2 className="text-lg font-bold tracking-display text-ink">{title}</h2>
    </div>
    <p className="max-w-[68ch] text-sm leading-relaxed text-ink-muted">{description}</p>
    {children}
  </section>
);
