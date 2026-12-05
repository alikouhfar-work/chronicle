import { IconBrandGoogle, IconMail } from '@tabler/icons-react';
import type { Icon } from '@tabler/icons-react';
import type { AuthProviderId } from '@/infra/auth/types';

/** One glyph per auth provider, so the sign-in list scans by mark as well as name. */
export const providerIcon = (id: AuthProviderId): Icon => {
  if (id === 'google') return IconBrandGoogle;
  return IconMail;
};
