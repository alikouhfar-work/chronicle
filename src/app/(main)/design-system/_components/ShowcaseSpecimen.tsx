import type { ReactNode } from 'react';

export type ShowcaseSpecimenProps = {
  label: string;
  /** Why the variant exists — one line, not a paragraph. */
  note?: string;
  children: ReactNode;
};

/**
 * One labelled specimen. The label is the variant's name as the code spells it,
 * so a reader can copy the prop value straight into a component.
 */
export const ShowcaseSpecimen = ({ label, note, children }: ShowcaseSpecimenProps) => (
  <div className="glass-card min-w-0 space-y-3 rounded-card border border-line p-5">
    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
      <code className="font-mono text-micro font-bold break-all text-accent-ink">{label}</code>
      {note ? <span className="text-micro text-ink-subtle">{note}</span> : null}
    </div>
    <div className="min-w-0">{children}</div>
  </div>
);
