import type { IconComponent } from '@/shared/types/icon';

export type HeaderNavItem = {
  href: string;
  icon: IconComponent;
  id: string;
  title: string;
};

export type HeaderNavLinkProps = {
  activeTab: boolean;
  item: HeaderNavItem;
};
