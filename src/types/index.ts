export interface User {
  id: string;
  display_name: string | null;
  avatar_url: string | null;
  created_at: string;
}

export interface Room {
  id: string;
  code: string;
  host_id: string;
  status: RoomStatus;
  match_threshold: number;
  streaming_platforms: string[];
  created_at: string;
}

export type RoomStatus = 'waiting' | 'active' | 'completed';

export interface RoomMember {
  id: string;
  room_id: string;
  user_id: string;
  joined_at: string;
  user?: User;
}

export interface Movie {
  id: number;
  title: string;
  poster_url: string | null;
  backdrop_url?: string | null;
  overview: string;
  release_year: number;
  genres: string[];
  rating?: number;
  cached_at: string;
}

export interface RoomMovie {
  id: string;
  room_id: string;
  movie_id: number;
  order_index: number;
  movie?: Movie;
}

export interface Swipe {
  id: string;
  room_id: string;
  user_id: string;
  movie_id: number;
  liked: boolean;
  swiped_at: string;
}

export interface Match {
  id: string;
  room_id: string;
  movie_id: number;
  matched_at: string;
  movie?: Movie;
}

export interface StreamingPlatform {
  id: string;
  name: string;
  logo_url: string;
  tmdb_provider_id: number;
}

export const STREAMING_PLATFORMS: StreamingPlatform[] = [
  { id: 'netflix', name: 'Netflix', logo_url: '/platforms/netflix.svg', tmdb_provider_id: 8 },
  { id: 'amazon_prime', name: 'Amazon Prime Video', logo_url: '/platforms/prime.svg', tmdb_provider_id: 9 },
  { id: 'disney_plus', name: 'Disney+', logo_url: '/platforms/disney.svg', tmdb_provider_id: 337 },
  { id: 'hulu', name: 'Hulu', logo_url: '/platforms/hulu.svg', tmdb_provider_id: 15 },
  { id: 'hbo_max', name: 'Max', logo_url: '/platforms/max.svg', tmdb_provider_id: 1899 },
  { id: 'apple_tv', name: 'Apple TV+', logo_url: '/platforms/apple.svg', tmdb_provider_id: 350 },
  { id: 'paramount_plus', name: 'Paramount+', logo_url: '/platforms/paramount.svg', tmdb_provider_id: 531 },
  { id: 'peacock', name: 'Peacock', logo_url: '/platforms/peacock.svg', tmdb_provider_id: 386 },
];

// Helper to get TMDB provider IDs from platform IDs
export function getTMDBProviderIds(platformIds: string[]): number[] {
  return STREAMING_PLATFORMS
    .filter((p) => platformIds.includes(p.id))
    .map((p) => p.tmdb_provider_id);
}

export interface TMDBMovie {
  id: number;
  title: string;
  poster_path: string | null;
  backdrop_path: string | null;
  overview: string;
  release_date: string;
  genre_ids: number[];
  vote_average: number;
}

export interface TMDBResponse {
  page: number;
  results: TMDBMovie[];
  total_pages: number;
  total_results: number;
}

export interface RoomWithMembers extends Room {
  members: RoomMember[];
  host?: User;
}

export type SwipeDirection = 'left' | 'right';

export interface RealtimePayload<T> {
  eventType: 'INSERT' | 'UPDATE' | 'DELETE';
  new: T;
  old: T | null;
}
