import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { auth } from '@/infra/auth/auth';
import { SignOutButton, UsernameForm } from '@/modules/user';
import { getProfileSummary } from '@/modules/user/services/getProfileSummary';
import { getFollowCounts } from '@/modules/user/services/getFollowState';
import { FollowSummary } from '@/modules/user/components/FollowSummary';
import { ProfileSettingsHeader } from '@/modules/user/components/ProfileSettingsHeader';
import { ProfileSettingsSection } from '@/modules/user/components/ProfileSettingsSection';
import { ProfileVisibilityForm } from '@/modules/user/components/ProfileVisibilityForm';
import { BackButton } from '@/shared/ui/BackButton';
import { PROFILE_SETTINGS_COPY } from '@/modules/user/constants';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Profile',
};

const ProfileSettingsPage = async () => {
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) redirect('/login?callbackUrl=/settings/profile');

  const user = await getProfileSummary(userId);

  if (!user) redirect('/login');

  const followCounts = await getFollowCounts(userId);

  const displayName = user.name?.trim() || user.username || 'Your account';

  return (
    <article className="animate-fade-in space-y-8 font-sans">
      <BackButton href="/" label="Back to dashboard" />

      <div className="space-y-1">
        <h1 className="text-2xl font-extrabold tracking-tight text-ink">
          {PROFILE_SETTINGS_COPY.pageTitle}
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-ink-muted">
          {PROFILE_SETTINGS_COPY.pageDescription}
        </p>
      </div>

      <ProfileSettingsHeader
        displayName={displayName}
        email={user.email}
        username={user.username}
        image={user.image}
        visibility={user.libraryVisibility}
      />

      <ProfileSettingsSection
        id="handle"
        title="Public handle"
        description="3–32 lowercase letters, numbers and underscores. People mention you with @handle."
      >
        <UsernameForm initialUsername={user.username} />
      </ProfileSettingsSection>

      <ProfileSettingsSection
        id="visibility"
        title="Who can see your library"
        description="Changing this saves immediately — there is nothing to submit."
      >
        <ProfileVisibilityForm value={user.libraryVisibility} />
      </ProfileSettingsSection>

      <ProfileSettingsSection
        id="graph"
        title="Followers & following"
        description="Both lists are public on your profile, where you can open every account."
        aside={
          !user.username ? (
            <span className="text-micro text-ink-muted">Set a handle to enable the links</span>
          ) : undefined
        }
      >
        <FollowSummary username={user.username} counts={followCounts} />
      </ProfileSettingsSection>

      <ProfileSettingsSection
        id="session"
        title="Session"
        description="Signing out ends the session on this device. Your library and reviews stay untouched."
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-xl text-xs leading-relaxed text-ink-muted">
            {PROFILE_SETTINGS_COPY.emailNote}
          </p>
          <SignOutButton />
        </div>
      </ProfileSettingsSection>
    </article>
  );
};

export default ProfileSettingsPage;
