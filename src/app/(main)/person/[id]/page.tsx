import { getCombinedCredits, getPerson } from '@/features/discovery/server';
import { PersonDetails } from '@/features/discovery/server';
import { notFound } from 'next/navigation';
import type { PersonDetailsPageProps } from '@/features/discovery';

const PersonDetailsPage = async ({ params }: PersonDetailsPageProps) => {
  const { id } = await params;
  const [person, combinedCredits] = await Promise.all([getPerson(id), getCombinedCredits(id)]);

  if (!person) {
    notFound();
  }

  return <PersonDetails person={person} combinedCredits={combinedCredits} />;
};

export default PersonDetailsPage;
