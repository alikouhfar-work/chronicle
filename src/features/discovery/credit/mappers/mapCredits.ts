import type { Credits, CreditsRaw } from '@/features/discovery/credit';
import { mapCast } from '@/features/discovery/credit/mappers/mapCast';
import { mapCrew } from '@/features/discovery/credit/mappers/mapCrew';

export const mapCredits = (credits: CreditsRaw): Credits => ({
  cast: mapCast(credits.cast),
  crew: mapCrew(credits.crew),
});
