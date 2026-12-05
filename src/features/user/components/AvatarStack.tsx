import { Avatar } from '@/shared/ui/Avatar';
import type { AvatarStackProps } from '@/features/user/types/avatarStack';

/**
 * The overlapping faces beside a Community row.
 *
 * Overlap is the point: four faces at 26px read as a group in the width one 32px
 * portrait would take, which is what lets the row stay a single line. Each face
 * carries a ring in the substrate colour so the stack separates without a box.
 *
 * An empty graph renders nothing — not a placeholder circle. A placeholder here
 * would be a face that belongs to nobody.
 */
export const AvatarStack = ({ people, size = 'sm' }: AvatarStackProps) => {
  if (people.length === 0) return null;

  return (
    <span className="flex items-center" aria-hidden>
      {people.map((person, index) => (
        <Avatar
          key={person.id}
          name={person.name?.trim() || person.username || '?'}
          image={person.image}
          size={size}
          compact
          className={index === 0 ? 'ring-2 ring-canvas' : '-ml-2 ring-2 ring-canvas'}
        />
      ))}
    </span>
  );
};
