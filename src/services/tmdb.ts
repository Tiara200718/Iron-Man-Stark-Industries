/**
 * Optional TMDB metadata helper.
 * Reads token ONLY from environment variable (VITE_TMDB_READ_TOKEN) if configured securely.
 * Never embeds or exposes API keys in frontend source; gracefully falls back to verified local dataset.
 */
const TMDB_TOKEN = import.meta.env.VITE_TMDB_READ_TOKEN as string | undefined;

export interface TmdbSupplement {
  posterUrl?: string;
  backdropUrl?: string;
  voteAverage?: number;
}

const cache = new Map<string, TmdbSupplement>();

export async function fetchOptionalTmdbPoster(title: string, year: number, mediaType: 'movie' | 'tv'): Promise<TmdbSupplement | null> {
  if (!TMDB_TOKEN) return null;
  const key = `${mediaType}:${title}:${year}`;
  if (cache.has(key)) return cache.get(key) ?? null;

  try {
    const param = mediaType === 'movie' ? `primary_release_year=${year}` : `first_air_date_year=${year}`;
    const res = await fetch(
      `https://api.themoviedb.org/3/search/${mediaType}?query=${encodeURIComponent(title)}&${param}&include_adult=false`,
      {
        headers: {
          Authorization: `Bearer ${TMDB_TOKEN}`,
          accept: 'application/json',
        },
      },
    );
    if (!res.ok) return null;
    const data = (await res.json()) as { results?: Array<{ poster_path?: string; backdrop_path?: string; vote_average?: number }> };
    const hit = data.results?.[0];
    if (!hit) return null;
    const result: TmdbSupplement = {
      posterUrl: hit.poster_path ? `https://image.tmdb.org/t/p/w500${hit.poster_path}` : undefined,
      backdropUrl: hit.backdrop_path ? `https://image.tmdb.org/t/p/w1280${hit.backdrop_path}` : undefined,
      voteAverage: typeof hit.vote_average === 'number' && hit.vote_average > 0 ? Number(hit.vote_average.toFixed(1)) : undefined,
    };
    cache.set(key, result);
    return result;
  } catch {
    return null;
  }
}
