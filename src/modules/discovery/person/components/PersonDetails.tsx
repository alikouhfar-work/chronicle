import { PageShell } from '@/shared/ui/PageShell';
import { PersonDetailsNavigation } from '@/modules/discovery/person';
import type { PersonDetailsProps } from '@/modules/discovery/person/types/personDetails';
import { PersonDetailsFilmography } from '@/modules/discovery/person/components/filmography/PersonDetailsFilmography';
import { PersonDetailsHero } from '@/modules/discovery/person/components/PersonDetailsHero';

/**
 * The person route renders through `PageShell`, so the name is the page's `h1`
 * and the hero below it is a portrait-plus-facts band rather than a second title.
 */
export const PersonDetails = ({ person, combinedCredits }: PersonDetailsProps) => {
  return (
    <PageShell
      title={person.name}
      eyebrow={person.knownForDepartment}
      back={{ href: '/search', label: 'Back to Search' }}
    >
      <PersonDetailsNavigation person={person} />
      <PersonDetailsHero person={person} combinedCreditsCount={combinedCredits.length} />
      <PersonDetailsFilmography personName={person.name} combinedCredits={combinedCredits} />
    </PageShell>
  );
};
