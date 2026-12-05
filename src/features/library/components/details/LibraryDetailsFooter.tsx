import type { LibraryDetailsFooterProps } from '@/features/library/types/libraryDetailsFooter';
import { DetailsCastList } from '@/features/library/components/details/DetailsCastList';
import { SimilarMediaCarousel } from '@/features/library/components/details/SimilarMediaCarousel';

export const LibraryDetailsFooter = ({ credits, similarMedia }: LibraryDetailsFooterProps) => {
  return (
    <div className="grid w-full min-w-0 grid-cols-1 gap-6 border-t border-line pt-4 lg:grid-cols-3">
      <DetailsCastList credits={credits} />
      <SimilarMediaCarousel similarMedia={similarMedia} />
    </div>
  );
};
