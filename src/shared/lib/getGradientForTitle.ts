const GRADIENTS = [
  'from-zinc-800 via-zinc-900 to-violet-950',
  'from-zinc-800 via-zinc-900 to-indigo-950',
  'from-zinc-850 via-zinc-900 to-violet-900/80',
  'from-zinc-850 via-zinc-900 to-indigo-900/80',
] as const;

/** Deterministic poster fallback: a title always gets the same gradient. */
export const getGradientForTitle = (title: string): string => {
  const safeTitle = typeof title === 'string' ? title : '';
  let sum = 0;
  for (let i = 0; i < safeTitle.length; i++) sum += safeTitle.charCodeAt(i);

  return GRADIENTS[sum % GRADIENTS.length] ?? GRADIENTS[0];
};
