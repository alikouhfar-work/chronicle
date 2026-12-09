/**
 * Makes a same-origin path absolute for a consumer that leaves the page.
 *
 * Open Graph tags and share text are read by servers, so a relative
 * `/api/images/...` means nothing to them. This lives apart from `appUrl` on
 * purpose: `appUrl` reaches `next/headers` to discover the request host, while this
 * helper is pure and safe in a Client Component's graph (`buildShareMessage` runs in
 * the share button). Already-absolute URLs pass through unchanged.
 */
export const toAbsoluteUrl = (value: string | null | undefined, baseUrl: string): string | null => {
  if (!value) return null;
  if (/^https?:\/\//.test(value)) return value;
  const path = value.startsWith('/') ? value : `/${value}`;
  return `${baseUrl.replace(/\/$/, '')}${path}`;
};
