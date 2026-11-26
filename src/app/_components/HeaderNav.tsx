'use client';

import { usePathname } from 'next/navigation';
import { navigation } from '@/shared/lib/navigation';
import { HeaderNavLink } from './HeaderNavLink';

/** Interactive navigation tabs: active route comes from the pathname; pending
 * state belongs to each link and is read by `HeaderNavLink`. */
export const HeaderNav = () => {
  const pathname = usePathname();

  const isActiveRoute = (href: string) =>
    href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <nav className="hidden items-center rounded-pill border border-line bg-surface-raised/80 p-1 backdrop-blur-xl md:flex">
      {navigation.map((item) => (
        <HeaderNavLink key={item.id} item={item} activeTab={isActiveRoute(item.href)} />
      ))}
    </nav>
  );
};
