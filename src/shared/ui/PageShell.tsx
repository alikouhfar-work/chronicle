import { BackButton } from '@/shared/ui/BackButton';
import { HeadingGuard } from '@/shared/ui/HeadingGuard';
import type { PageShellProps } from '@/shared/types/pageShell';

/**
 * The page shell. Every route in the app renders through this, which is the whole
 * point: before it existed, twelve pages each chose their own title element, title
 * size, vertical rhythm, reading width and back-link rule.
 *
 * What it owns, so pages cannot:
 *   - the page's only `h1` (properties are enforced by `assertSingleHeading`)
 *   - the title scale: `default` → 24/30px, `hero` → 36/48px
 *   - the vertical rhythm: one stack, 24px mobile / 32px desktop
 *   - the entry transition: `animate-fade-in` lives here, so the timing cannot
 *     drift page by page
 *
 * It does NOT own the horizontal padding of the app frame — that is
 * `(main)/layout.tsx`, declared once, and a page adding its own `px-*` would
 * double-pad and desynchronise from the header.
 */
export const PageShell = ({
  title,
  children,
  eyebrow,
  description,
  back,
  actions,
  ownsHeading = false,
}: PageShellProps) => {
  // `title` stays required from every route even when the body owns the heading:
  // it is the document title the route reads for `generateMetadata`, and an owning
  // body has no title block to take it from.
  const hasHeader = !ownsHeading && Boolean(eyebrow || title || description || actions);

  return (
    <article className="animate-fade-in w-full space-y-6 font-sans md:space-y-8">
      {back && <BackButton href={back.href} label={back.label} />}

      {hasHeader && (
        <header className="space-y-2">
          {eyebrow && (
            <p className="text-micro tracking-label text-accent-ink font-semibold uppercase">
              {eyebrow}
            </p>
          )}

          <div className="flex items-center justify-between gap-3 sm:gap-6">
            <h1 className="page-title min-w-0">{title}</h1>
            {actions && (
              <div className="action-slot flex h-7 shrink-0 items-center gap-2 sm:h-[35px]">
                {actions}
              </div>
            )}
          </div>

          {description && (
            <p className="text-ink-muted max-w-[68ch] text-sm leading-relaxed">{description}</p>
          )}
        </header>
      )}

      <HeadingGuard owns={ownsHeading}>{children}</HeadingGuard>
    </article>
  );
};
