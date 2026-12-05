import type { SearchResultRaw } from '@/features/discovery/search';
import type { SearchResult } from '@/features/discovery/search/types/searchResult';
import { mapShowSearchResult } from '@/features/show/server';
import { mapMovieSearchResult } from '@/features/movie/server';

export const mapSearchResult = (
  searchResults: SearchResultRaw[],
  genreDictionary: Map<number, string>,
): SearchResult[] =>
  searchResults
    .filter((result) => result.media_type === 'tv' || result.media_type === 'movie')
    .map((result) => {
      if (result.media_type === 'tv') {
        return mapShowSearchResult(result, genreDictionary);
      }
      return mapMovieSearchResult(result, genreDictionary);
    });
