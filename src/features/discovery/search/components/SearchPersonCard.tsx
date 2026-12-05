import Image from 'next/image';
import Link from 'next/link';
import { IconUserCircle } from '@tabler/icons-react';
import { getTmdbImageUrl } from '@/infra/tmdb/images';
import type { SearchPersonCardProps } from '@/features/discovery/search/types/searchPersonCard';

/** A cast/crew result: portrait, name, and what they do. */
export const SearchPersonCard = ({ person }: SearchPersonCardProps) => {
  const portrait = getTmdbImageUrl(person.profilePath, 'avatar', 'w185');

  return (
    <li className="group glass-card glass-card-interactive overflow-hidden rounded-card border border-line">
      <Link
        href={`/person/${person.id}`}
        className="flex items-center gap-3 p-3"
        aria-label={`View ${person.name}`}
      >
        <div className="relative size-14 shrink-0 overflow-hidden rounded-pill border border-line bg-surface-raised">
          {portrait ? (
            <Image fill alt={person.name} src={portrait} sizes="56px" className="object-cover" />
          ) : (
            <span className="flex h-full w-full items-center justify-center text-ink-muted">
              <IconUserCircle size={22} aria-hidden />
            </span>
          )}
        </div>
        <div className="min-w-0">
          <p className="truncate text-xs font-bold text-ink transition-colors group-hover:text-accent-ink">
            {person.name}
          </p>
          <p className="truncate text-micro text-ink-muted">{person.knownForDepartment}</p>
        </div>
      </Link>
    </li>
  );
};
