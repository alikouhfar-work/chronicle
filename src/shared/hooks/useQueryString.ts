import { useCallback } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import type { CreateQueryString, UseQueryStringResult } from '@/shared/types/useQueryString';

export const useQueryString = (): UseQueryStringResult => {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();

  const createQueryString = useCallback<CreateQueryString>(
    (name, value) => {
      const params = new URLSearchParams(searchParams.toString());

      if (typeof name === 'string') {
        if (value === '' || value === undefined) {
          params.delete(name);
        } else {
          params.set(name, String(value));
        }
      } else {
        Object.entries(name).forEach(([key, val]) => {
          if (val === '') {
            params.delete(key);
          } else {
            params.set(key, String(val));
          }
        });
      }

      const next = params.toString();
      const current = searchParams.toString();
      if (next === current) return;

      const url = next ? `${pathname}?${next}` : pathname;
      // Intentionally NOT wrapped in startTransition: this is an urgent
      // navigation, so the async results below the <Suspense> boundary
      // suspend and the loading skeleton shows natively. Wrapping it in a
      // transition would keep the stale UI and suppress the fallback.
      router.replace(url);
    },
    [pathname, router, searchParams],
  );

  return { searchParams, createQueryString };
};
