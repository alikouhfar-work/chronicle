/**
 * The URL state the media-type switch carries across a type change: every filter the
 * page owns except `type` itself. Read by `buildHref`, so switching TV ↔ Movies never
 * silently resets status, sort or search.
 */
export type LibraryMediaTypeFilterState = {
  status?: string;
  sort?: string;
  search?: string;
};
