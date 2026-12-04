/**
 * The monogram: the initials a person is drawn as, and the colour family they
 * keep everywhere.
 *
 * This is the single source of truth for how an account is rendered when it has
 * no portrait uploaded — which, for most accounts, is always. Two surfaces draw
 * it (the profile rail and the settings masthead) and they must agree: before
 * this lived in one place, the rail showed the accent "hero" treatment while
 * settings showed a hashed family, so the same person appeared in two colours a
 * screen apart.
 *
 * The family hash is the design sheet's own (sum of char codes, modulo seven), so
 * a name lands on the same family in the sheets and in the app. It is
 * deterministic on purpose: a per-render random pick would repaint faces on every
 * navigation.
 */

/**
 * Up to two initials, uppercased. Falls back to `?` for a nameless account.
 *
 * Two letters for a single name (`Zendaya` → `ZE`), first + last for a longer one
 * (`Ada Lovelace` → `AL`), honorifics skipped (`Dr Strange` → `ST`). This is the
 * rule `createMonogram` established for review cards and cast lists, absorbed
 * here so a person is drawn from one implementation everywhere — the avatar tile,
 * the review card and the cast list previously each had their own.
 */
export const getMonogram = (name: string | null): string => {
  const cleaned = (name || '').trim().replace(/\s+/g, ' ').normalize('NFKD');
  const parts = cleaned
    .split(' ')
    .filter(Boolean)
    .filter((part) => !/^(mr|mrs|ms|dr|jr|sr)$/i.test(part));

  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0]?.slice(0, 2).toUpperCase() || '?';

  const first = parts[0]?.[0] ?? '';
  const last = parts[parts.length - 1]?.[0] ?? '';
  return `${first}${last}`.toUpperCase() || '?';
};

/**
 * A single letter, for a tile too small for two.
 *
 * The follow stack overlaps 28px faces by 8px, so the first face's second letter
 * is covered by its neighbour and both are cramped. A stack is a presence preview
 * rather than a name, so one letter reads where two do not. Everything else — an
 * avatar in a list, a review byline, a cast row — uses the full pair.
 */
export const getMonogramLetter = (name: string | null): string => getMonogram(name).slice(0, 1);

/** The colour family index (0–6) a name hashes to. */
export const getMonogramFamily = (name: string | null): number => {
  let sum = 0;
  for (const char of name || '?') sum += char.charCodeAt(0);
  return sum % 7;
};

/**
 * The class for a monogram tile.
 *
 * `hero` is the treatment an account's own face gets on a page about that
 * account: the accent gradient with an outer halo, rather than one of the seven
 * families. Both the profile rail and the settings masthead pass it, which is
 * what keeps the two looking like the same person.
 */
export const getMonogramClass = (name: string | null, hero = false): string =>
  hero ? 'monogram-hero' : `monogram-${getMonogramFamily(name)}`;
