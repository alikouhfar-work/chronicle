export const formatCountryBadge = (countries?: string[]): string | null => {
  if (!countries || countries.length === 0) return null;

  const [first, second] = countries;
  if (!first) return null;
  if (!second) return first;
  if (countries.length === 2) return `${first}, ${second}`;

  return `${first}, ${second} +${countries.length - 2}`;
};
