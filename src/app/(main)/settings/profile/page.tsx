import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { IconArrowUpRight, IconLock } from '@tabler/icons-react';
import { auth } from '@/infra/auth/auth';
import { UsernameForm } from '@/modules/user';
import { getProfileSummary } from '@/modules/user/services/getProfileSummary';
import { getFollowCounts } from '@/modules/user/services/getFollowState';
import { getProfileStats } from '@/modules/user/services/getProfileStats';
import { getProfileGraphPreview } from '@/modules/user/services/getProfileGraphPreview';
import { ProfileSettingsMasthead } from '@/modules/user/components/ProfileSettingsMasthead';
import { ProfileSettingsSection } from '@/modules/user/components/ProfileSettingsSection';
import { ProfileSettingsGraph } from '@/modules/user/components/ProfileSettingsGraph';
import { ProfileSettingsSession } from '@/modules/user/components/ProfileSettingsSession';
import { ProfileVisibilityForm } from '@/modules/user/components/ProfileVisibilityForm';
import { PageShell } from '@/shared/ui/PageShell';
import { formatMinutes } from '@/shared/lib/formatMinutes';
import { PROFILE_SETTINGS_COPY } from '@/modules/user/constants';
import { profileGraphHref } from '@/modules/user/lib/profileGraph';
import type { ProfileSettingsFigure, ProfileSettingsGraphRow } from '@/modules/user/types/profileSettings';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Profile',
};

/**
 * Profile settings, as the "Document" direction: one reading column, numbered
 * rows, a label column and a control column.
 *
 * Chosen over the "Control room" index because a settings page is a document, not
 * a dashboard: four decisions read top to bottom, each with its own explanation
 * beside the control it governs. The left index in Control room duplicated the
 * reading order and cost 218px of a 1216px frame to do it.
 *
 * Two departures from the sheet, both deliberate:
 *
 *   - **The body spans the full frame.** The sheet caps the whole document at
 *     1280px with a 560px control column, which leaves a third of a wide screen
 *     empty. Here every row spans the frame and only the *control* carries the
 *     sheet's 560px measure, so the label column and the rule between rows run
 *     edge to edge while the input stays a control rather than a paragraph.
 *   - **The masthead's figures are the profile rail's four.** The sheet prints
 *     films / series / episodes / watched, which is what the rail already owns, so
 *     the two surfaces cannot report different numbers.
 *
 * The two defects of the shipped page this shape removes are worth naming, because
 * they are what "duplicated labels" actually meant: every section heading repeated
 * its own field label a few lines lower ("Public handle" twice, "Who can see your
 * library" twice), and the right half of the page carried nothing at all. A row per
 * decision with the label stated once, in the heading, fixes the first.
 */
const ProfileSettingsPage = async () => {
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) redirect('/login?callbackUrl=/settings/profile');

  const user = await getProfileSummary(userId);

  if (!user) redirect('/login');

  const [followCounts, stats, preview] = await Promise.all([
    getFollowCounts(userId),
    getProfileStats(userId),
    getProfileGraphPreview(userId),
  ]);

  const displayName = user.name?.trim() || user.username || 'Your account';
  const hasHandle = Boolean(user.username);

  const figures: ProfileSettingsFigure[] = [
    { label: 'films', value: String(stats.filmCount) },
    { label: 'series', value: String(stats.seriesCount) },
    { label: 'episodes', value: String(stats.episodesWatched) },
    { label: 'watched', value: formatMinutes(stats.minutesWatched) },
  ];

  const graphRows: ProfileSettingsGraphRow[] = [
    {
      id: 'followers',
      label: 'Followers',
      hint: 'People who follow you',
      count: followCounts.followers,
      href: user.username ? profileGraphHref(user.username, 'followers') : null,
    },
    {
      id: 'following',
      label: 'Following',
      hint: 'Accounts you follow',
      count: followCounts.following,
      href: user.username ? profileGraphHref(user.username, 'following') : null,
    },
  ];

  return (
    <PageShell
      width="wide"
      eyebrow={PROFILE_SETTINGS_COPY.eyebrow}
      title={PROFILE_SETTINGS_COPY.pageTitle}
      description={PROFILE_SETTINGS_COPY.pageDescription}
      actions={
        user.username ? (
          <Link
            href={`/user/${user.username}`}
            aria-label={PROFILE_SETTINGS_COPY.viewProfile}
            className="inline-flex items-center gap-2 rounded-control border border-line-control bg-surface-soft px-3 text-xs font-bold text-ink-secondary transition-colors hover:border-line-strong hover:text-ink sm:px-4"
          >
            <IconArrowUpRight size={13} aria-hidden />
            {/* The label is hidden under `sm`: at 390 the title row is 358px and a
                163px button beside "Profile" left the title 150px, which is where
                a longer page name would have truncated. The icon keeps the action
                reachable and the aria-label keeps it named. */}
            <span className="hidden sm:inline">{PROFILE_SETTINGS_COPY.viewProfile}</span>
          </Link>
        ) : null
      }
    >
      <div>
        <ProfileSettingsMasthead
          displayName={displayName}
          username={user.username}
          image={user.image}
          visibility={user.libraryVisibility}
          createdAt={user.createdAt}
          figures={figures}
        />

        <ProfileSettingsSection
          id="handle"
          index="01"
          title="Public handle"
          description="The name people type after @ to mention you in a review."
        >
          <UsernameForm initialUsername={user.username} />
        </ProfileSettingsSection>

        <ProfileSettingsSection
          id="visibility"
          index="02"
          title="Library visibility"
          description="Who can browse the shelf and its counts. Saves the moment you choose."
        >
          <ProfileVisibilityForm value={user.libraryVisibility} />
        </ProfileSettingsSection>

        <ProfileSettingsSection
          id="graph"
          index="03"
          title="Followers & following"
          description="Both lists live on your public profile and are public themselves."
        >
          <ProfileSettingsGraph rows={graphRows} hasHandle={hasHandle} preview={preview} />
        </ProfileSettingsSection>

        <ProfileSettingsSection
          id="session"
          index="04"
          title="Session"
          description="The device signed in right now. Your library and reviews are untouched."
        >
          <ProfileSettingsSession email={user.email} />
        </ProfileSettingsSection>

        <p className="mt-5 flex items-center gap-[7px] border-t border-line pt-4 text-micro text-ink-subtle">
          <IconLock size={12} aria-hidden />
          {PROFILE_SETTINGS_COPY.footnote}
        </p>
      </div>
    </PageShell>
  );
};

export default ProfileSettingsPage;
