import type { SimilarShow, TrackedShow } from '@/features/show';
import type { Credits } from '@/features/discovery';
import type { SimilarMovie, TrackedMovie } from '@/features/movie';
import type { MediaType } from '@/shared/types/media';
import type { CommentAuthor } from '@/features/comments';
import type { InitialCommentPage } from '@/features/comments';
import type { NoteView } from '@/features/notes';

type LibraryShowDetailsBaseProps = {
  credits: Credits | null;
  viewer: CommentAuthor | null;
  /** Server-rendered first page of the public review feed. */
  initialReviews?: InitialCommentPage;
  /** Server-rendered first page of the viewer's private notes. */
  initialNotes?: NoteView[];
};

export type LibraryShowDetailsProps =
  | (LibraryShowDetailsBaseProps & {
      media: TrackedMovie;
      mediaType: Extract<MediaType, 'movie'>;
      similarMedia: SimilarMovie[];
    })
  | (LibraryShowDetailsBaseProps & {
      media: TrackedShow;
      mediaType: Extract<MediaType, 'tv'>;
      similarMedia: SimilarShow[];
    });
