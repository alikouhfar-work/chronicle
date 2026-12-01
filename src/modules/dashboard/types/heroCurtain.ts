/**
 * The still that opens the dashboard hero.
 *
 * It is deliberately *attributed* rather than anonymous atmosphere: an unlabelled
 * backdrop is decoration, a backdrop that names the title it came from is a
 * statement about this library. `null` when the shelf is empty or nothing carries
 * artwork — the curtain then renders as a plain wash.
 */
export type HeroCurtain = {
  title: string;
  /** TMDB backdrop path, already resolved for `<Image>`. */
  backdropPath: string | null;
  mediaType: 'tv' | 'movie';
  /** Where the attribution line links. */
  href: string;
  /** `S3 · Episode 4` for a series, the release year for a film. */
  context: string | null;
};
