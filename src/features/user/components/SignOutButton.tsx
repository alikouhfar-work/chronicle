'use client';

import { useState } from 'react';
import { signOut } from 'next-auth/react';
import { IconLogout } from '@tabler/icons-react';
import { Button } from '@/shared/ui/Button';

/** Client leaf: the app's only sign-out trigger, hosted on the profile page. */
export const SignOutButton = () => {
  const [signingOut, setSigningOut] = useState(false);

  const handleSignOut = () => {
    if (signingOut) return;
    setSigningOut(true);
    void signOut({ redirectTo: '/login' });
  };

  return (
    <Button
      type="button"
      variant="outline"
      tone="danger"
      size="md"
      onClick={handleSignOut}
      disabled={signingOut}
      loading={signingOut}
      icon={<IconLogout size={14} aria-hidden />}
      className="w-full sm:w-auto sm:flex-none"
    >
      {signingOut ? 'Signing out…' : 'Sign out'}
    </Button>
  );
};
