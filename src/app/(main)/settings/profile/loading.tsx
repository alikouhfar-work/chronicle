import { Skeleton } from '@/shared/ui/Skeleton';

/**
 * The settings page's box model: heading, identity row, then four hairline
 * sections. Same `space-y-8` and the same section padding as the page, so the
 * streamed content lands without a shift.
 */
const ProfileSettingsLoading = () => (
  <article
    id="profile-settings-skeleton"
    aria-busy="true"
    aria-label="Loading profile settings"
    className="animate-fade-in space-y-8 font-sans select-none"
  >
    <Skeleton className="h-8 w-40 rounded-pill" />

    <div className="space-y-2">
      <Skeleton className="h-7 w-32 rounded-xs" />
      <Skeleton className="h-4 w-full max-w-md rounded-xs" />
    </div>

    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
      <Skeleton className="size-16 shrink-0 rounded-pill" />
      <div className="min-w-0 flex-1 space-y-2">
        <Skeleton className="h-6 w-44 rounded-xs" />
        <Skeleton className="h-4 w-64 rounded-xs" />
        <Skeleton className="h-3 w-52 rounded-xs" />
      </div>
      <Skeleton className="h-10 w-40 shrink-0 rounded-control" />
    </div>

    {[0, 1, 2, 3].map((section) => (
      <div key={section} className="space-y-4 border-t border-line pt-6">
        <div className="space-y-1.5">
          <Skeleton className="h-4 w-36 rounded-xs" />
          <Skeleton className="h-3 w-full max-w-sm rounded-xs" />
        </div>
        <Skeleton className="h-12 w-full rounded-control" />
      </div>
    ))}
  </article>
);

export default ProfileSettingsLoading;
