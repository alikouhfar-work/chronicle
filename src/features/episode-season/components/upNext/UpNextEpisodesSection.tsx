import { UpNextEpisodesSectionHeader } from '@/features/episode-season/components/upNext/UpNextEpisodesSectionHeader';
import { UpNextEpisodesEmpty } from '@/features/episode-season/components/upNext/UpNextEpisodesEmpty';
import { UpNextEpisodesList } from '@/features/episode-season/components/upNext/UpNextEpisodesList';
import { getUpNextEpisodes } from '@/features/episode-season/services/getUpNextEpisodes';

export const UpNextEpisodesSection = async () => {
  const upNextEpisodes = await getUpNextEpisodes();

  return (
    <section className="space-y-4">
      <UpNextEpisodesSectionHeader upNextEpisodesCount={upNextEpisodes.length} />

      {upNextEpisodes.length === 0 ? (
        <UpNextEpisodesEmpty />
      ) : (
        <UpNextEpisodesList episodes={upNextEpisodes} />
      )}
    </section>
  );
};
