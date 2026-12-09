import { PageShell } from '@/shared/ui/PageShell';
import { PersonDetailsNavigation } from './PersonDetailsNavigation';
import type { PersonDetailsProps } from '@/features/person/types/personDetails';
import { PersonDetailsFilmography } from '@/features/person/components/filmography/PersonDetailsFilmography';
import { PersonDetailsHero } from '@/features/person/components/PersonDetailsHero';

/**
 * The person route renders through `PageShell`, so the name is the page's `h1`
 * and the hero below it is a portrait-plus-facts band rather than a second title.
 */
export const PersonDetails = ({ person, combinedCredits }: PersonDetailsProps) => {
  return (
    <PageShell
      title={person.name}
      eyebrow={person.knownForDepartment}
      back={{ href: '/library', label: 'Back to Library' }}
    >
      <PersonDetailsNavigation person={person} />
      <PersonDetailsHero person={person} combinedCreditsCount={combinedCredits.length} />
      <PersonDetailsFilmography personName={person.name} combinedCredits={combinedCredits} />
    </PageShell>
  );
};
