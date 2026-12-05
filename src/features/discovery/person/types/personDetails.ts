import type { Person } from '@/features/discovery/person/types/person';
import type { CombinedCredit } from '@/features/discovery/person/types/combinedCredit';

export type PersonDetailsProps = {
  person: Person;
  combinedCredits: CombinedCredit[];
};
