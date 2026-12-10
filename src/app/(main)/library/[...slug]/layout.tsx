import type { ReactNode } from 'react';

const LibraryDetailsLayout = ({
  children,
}: Readonly<{
  children: ReactNode;
}>) => {
  // The page renders its own `PageShell` (back control included) inside this
  // article; the layout only owns the type and the vertical rhythm.
  return (
    <article className="animate-fade-in space-y-8 font-sans">
      {children}
    </article>
  );
};

export default LibraryDetailsLayout;
