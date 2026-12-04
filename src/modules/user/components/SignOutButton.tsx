'use client';

import { useState } from 'react';
import { signOut } from 'next-auth/react';
import { IconLoader2, IconLogout } from '@tabler/icons-react';

/** Client leaf: the app's only sign-out trigger, hosted on the profile page. */
export const SignOutButton = () => {
  const [signingOut, setSigningOut] = useState(false);

  const handleSignOut = () => {
    if (signingOut) return;
    setSigningOut(true);
    void signOut({ redirectTo: '/login' });
  };

  return (
    <button
      type="button"
      onClick={handleSignOut}
      disabled={signingOut}
      className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-1.5 rounded-control border border-danger/40 bg-transparent px-3 text-micro font-bold text-danger transition-colors hover:bg-danger-soft disabled:cursor-wait disabled:opacity-50 sm:w-auto sm:flex-none lg:h-8"
    >
      {signingOut ? (
        <IconLoader2 size={14} className="animate-spin motion-reduce:animate-none" />
      ) : (
        <IconLogout size={14} />
      )}
      {signingOut ? 'Signing out…' : 'Sign out'}
    </button>
  );
};
