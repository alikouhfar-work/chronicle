import type { ReadonlyURLSearchParams } from 'next/navigation';

/**
 * The query-string writer: either one `name`/`value` pair or an object of the
 * pairs to set. A `''` or `undefined` value deletes that key.
 */
export type CreateQueryString = (
  name: string | Record<string, string | number>,
  value?: string | number,
) => void;

export type UseQueryStringResult = {
  searchParams: ReadonlyURLSearchParams;
  createQueryString: CreateQueryString;
};
