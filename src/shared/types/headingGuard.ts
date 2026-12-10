import type { ReactNode } from 'react';

/** The page-body guard's shape: what it wraps, and whether that body owns the `h1`. */
export type HeadingGuardProps = {
  children: ReactNode;
  owns: boolean;
};
