import type { Person } from '@/features/person/types/person';
import type { CombinedCredit } from '@/features/person/types/combinedCredit';

export type PersonDetailsProps = {
  person: Person;
  combinedCredits: CombinedCredit[];
};
