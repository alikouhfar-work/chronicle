import Link from 'next/link';
import { IconMovie } from '@tabler/icons-react';
import { DASHBOARD_HERO_COPY } from '@/features/dashboard/constants';
import type { DashboardHeroEmptyProps } from '@/features/dashboard/types/dashboardHero';

/**
 * The empty shelf — still a hero, still the page's `h1`.
 *
 * A band that renders nothing on a brand-new account is indistinguishable from a
 * rendering bug, and the one thing a new user can do next belongs here. The
 * heading is the same one the populated hero uses, so the page does not change its
 * name depending on whether the shelf has anything in it; only the standfirst and
 * the action differ.
 *
 * `EmptyState` ships no link action, so the primary button is composed from the
 * documented recipe (design-system §10) rather than a new class.
 */
export const DashboardHeroEmpty = ({
  heading,
  title,
  description,
  actionLabel,
}: DashboardHeroEmptyProps) => (
  <section className="glass-panel relative isolate overflow-hidden rounded-card">
    <div className="ambient-glow pointer-events-none absolute inset-0 opacity-70" />

    <div className="relative z-10 flex flex-col gap-7 px-6 py-10 sm:px-10 sm:py-14">
      <div className="max-w-2xl space-y-4">
        <p className="text-micro font-semibold tracking-label text-accent-ink uppercase">
          {DASHBOARD_HERO_COPY.eyebrow}
        </p>

        <h1 className="font-display text-4xl leading-[1.05] font-extrabold tracking-display text-ink text-balance sm:text-5xl">
          {heading}
        </h1>

        <div className="flex items-start gap-3">
          <span
            aria-hidden
            className="mt-0.5 shrink-0 rounded-xs border border-accent-line bg-accent-soft p-2 text-accent-ink"
          >
            <IconMovie size={18} />
          </span>
          <div className="min-w-0 space-y-1">
            <p className="text-sm font-bold text-ink">{title}</p>
            <p className="max-w-prose text-xs leading-relaxed text-ink-muted">{description}</p>
          </div>
        </div>
      </div>

      <Link
        href="/library"
        className="inline-flex min-h-11 w-fit items-center justify-center rounded-control bg-accent px-5 text-xs font-bold text-on-accent shadow-glow transition-colors duration-150 hover:bg-accent-bright"
      >
        {actionLabel}
      </Link>
    </div>
  </section>
);
