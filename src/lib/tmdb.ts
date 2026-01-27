import type { TMDBMovie, TMDBResponse, Movie } from '@/types';

const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const TMDB_IMAGE_BASE_URL = 'https://image.tmdb.org/t/p';

export const TMDB_GENRES: Record<number, string> = {
  28: 'Action',
  12: 'Adventure',
  16: 'Animation',
  35: 'Comedy',
  80: 'Crime',
  99: 'Documentary',
  18: 'Drama',
  10751: 'Family',
  14: 'Fantasy',
  36: 'History',
  27: 'Horror',
  10402: 'Music',
  9648: 'Mystery',
  10749: 'Romance',
  878: 'Science Fiction',
  10770: 'TV Movie',
  53: 'Thriller',
  10752: 'War',
  37: 'Western',
};

async function tmdbFetch<T>(endpoint: string, params: Record<string, string> = {}): Promise<T> {
  const url = new URL(`${TMDB_BASE_URL}${endpoint}`);
  Object.entries(params).forEach(([key, value]) => {
    url.searchParams.append(key, value);
  });

  const response = await fetch(url.toString(), {
    headers: {
      Authorization: `Bearer ${process.env.TMDB_ACCESS_TOKEN}`,
      'Content-Type': 'application/json',
    },
    next: { revalidate: 3600 }, // Cache for 1 hour
  });

  if (!response.ok) {
    throw new Error(`TMDB API error: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

export async function getPopularMovies(page: number = 1): Promise<TMDBResponse> {
  return tmdbFetch<TMDBResponse>('/movie/popular', {
    page: page.toString(),
    language: 'en-US',
  });
}

export async function getTopRatedMovies(page: number = 1): Promise<TMDBResponse> {
  return tmdbFetch<TMDBResponse>('/movie/top_rated', {
    page: page.toString(),
    language: 'en-US',
  });
}

export async function getNowPlayingMovies(page: number = 1): Promise<TMDBResponse> {
  return tmdbFetch<TMDBResponse>('/movie/now_playing', {
    page: page.toString(),
    language: 'en-US',
  });
}

export async function searchMovies(query: string, page: number = 1): Promise<TMDBResponse> {
  return tmdbFetch<TMDBResponse>('/search/movie', {
    query,
    page: page.toString(),
    language: 'en-US',
    include_adult: 'false',
  });
}

export async function discoverMovies(
  params: {
    page?: number;
    genres?: number[];
    minRating?: number;
    year?: number;
    sortBy?: string;
    watchProviders?: number[];
    watchRegion?: string;
  } = {}
): Promise<TMDBResponse> {
  const queryParams: Record<string, string> = {
    page: (params.page || 1).toString(),
    language: 'en-US',
    include_adult: 'false',
    'vote_count.gte': '100',
    sort_by: params.sortBy || 'popularity.desc',
  };

  if (params.genres && params.genres.length > 0) {
    queryParams.with_genres = params.genres.join(',');
  }

  if (params.minRating) {
    queryParams['vote_average.gte'] = params.minRating.toString();
  }

  if (params.year) {
    queryParams.primary_release_year = params.year.toString();
  }

  // Filter by streaming providers
  if (params.watchProviders && params.watchProviders.length > 0) {
    queryParams.with_watch_providers = params.watchProviders.join('|');
    queryParams.watch_region = params.watchRegion || 'US';
  }

  return tmdbFetch<TMDBResponse>('/discover/movie', queryParams);
}

export function transformTMDBMovie(tmdbMovie: TMDBMovie): Movie {
  const releaseYear = tmdbMovie.release_date
    ? parseInt(tmdbMovie.release_date.split('-')[0], 10)
    : 0;

  return {
    id: tmdbMovie.id,
    title: tmdbMovie.title,
    poster_url: tmdbMovie.poster_path
      ? `${TMDB_IMAGE_BASE_URL}/w500${tmdbMovie.poster_path}`
      : null,
    backdrop_url: tmdbMovie.backdrop_path
      ? `${TMDB_IMAGE_BASE_URL}/w1280${tmdbMovie.backdrop_path}`
      : null,
    overview: tmdbMovie.overview,
    release_year: releaseYear,
    genres: tmdbMovie.genre_ids.map((id) => TMDB_GENRES[id] || 'Unknown'),
    rating: tmdbMovie.vote_average,
    cached_at: new Date().toISOString(),
  };
}

export function getPosterUrl(
  posterPath: string | null,
  size: 'w200' | 'w300' | 'w500' | 'original' = 'w500'
): string | null {
  if (!posterPath) return null;
  return `${TMDB_IMAGE_BASE_URL}/${size}${posterPath}`;
}

export function getBackdropUrl(
  backdropPath: string | null,
  size: 'w780' | 'w1280' | 'original' = 'w1280'
): string | null {
  if (!backdropPath) return null;
  return `${TMDB_IMAGE_BASE_URL}/${size}${backdropPath}`;
}
