import type { Cast, CastRaw } from '@/features/credit/types/cast';
import type { Crew, CrewRaw } from '@/features/credit/types/crew';

export type Credits = {
  cast: Cast[];
  crew: Crew[];
};

export type CreditsRaw = {
  cast: CastRaw[];
  crew: CrewRaw[];
};
