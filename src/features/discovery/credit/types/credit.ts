import type { Cast, CastRaw } from '@/features/discovery/credit/types/cast';
import type { Crew, CrewRaw } from '@/features/discovery/credit/types/crew';

export type Credits = {
  cast: Cast[];
  crew: Crew[];
};

export type CreditsRaw = {
  cast: CastRaw[];
  crew: CrewRaw[];
};
