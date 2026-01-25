import { describe, it, expect } from 'vitest';
import { transformTMDBMovie, getPosterUrl, getBackdropUrl, TMDB_GENRES } from '../../src/lib/tmdb';
import type { TMDBMovie } from '../../src/types';

describe('transformTMDBMovie', () => {
  const mockTMDBMovie: TMDBMovie = {
    id: 12345,
    title: 'Test Movie',
    poster_path: '/test-poster.jpg',
    backdrop_path: '/test-backdrop.jpg',
    overview: 'This is a test movie overview.',
    release_date: '2024-06-15',
    genre_ids: [28, 12, 878],
    vote_average: 7.5,
  };

  it('should transform TMDB movie to app movie format', () => {
    const movie = transformTMDBMovie(mockTMDBMovie);

    expect(movie.id).toBe(12345);
    expect(movie.title).toBe('Test Movie');
    expect(movie.overview).toBe('This is a test movie overview.');
    expect(movie.release_year).toBe(2024);
    expect(movie.rating).toBe(7.5);
  });

  it('should generate correct poster URL', () => {
    const movie = transformTMDBMovie(mockTMDBMovie);
    expect(movie.poster_url).toBe('https://image.tmdb.org/t/p/w500/test-poster.jpg');
  });

  it('should generate correct backdrop URL', () => {
    const movie = transformTMDBMovie(mockTMDBMovie);
    expect(movie.backdrop_url).toBe('https://image.tmdb.org/t/p/w1280/test-backdrop.jpg');
  });

  it('should map genre IDs to genre names', () => {
    const movie = transformTMDBMovie(mockTMDBMovie);
    expect(movie.genres).toContain('Action');
    expect(movie.genres).toContain('Adventure');
    expect(movie.genres).toContain('Science Fiction');
  });

  it('should handle missing poster path', () => {
    const movieWithoutPoster = { ...mockTMDBMovie, poster_path: null };
    const movie = transformTMDBMovie(movieWithoutPoster);
    expect(movie.poster_url).toBeNull();
  });

  it('should handle missing release date', () => {
    const movieWithoutDate = { ...mockTMDBMovie, release_date: '' };
    const movie = transformTMDBMovie(movieWithoutDate);
    expect(movie.release_year).toBe(0);
  });
});

describe('getPosterUrl', () => {
  it('should return correct URL for poster path', () => {
    const url = getPosterUrl('/poster.jpg');
    expect(url).toBe('https://image.tmdb.org/t/p/w500/poster.jpg');
  });

  it('should support different sizes', () => {
    const url = getPosterUrl('/poster.jpg', 'w200');
    expect(url).toBe('https://image.tmdb.org/t/p/w200/poster.jpg');
  });

  it('should return null for null path', () => {
    const url = getPosterUrl(null);
    expect(url).toBeNull();
  });
});

describe('getBackdropUrl', () => {
  it('should return correct URL for backdrop path', () => {
    const url = getBackdropUrl('/backdrop.jpg');
    expect(url).toBe('https://image.tmdb.org/t/p/w1280/backdrop.jpg');
  });

  it('should support different sizes', () => {
    const url = getBackdropUrl('/backdrop.jpg', 'w780');
    expect(url).toBe('https://image.tmdb.org/t/p/w780/backdrop.jpg');
  });

  it('should return null for null path', () => {
    const url = getBackdropUrl(null);
    expect(url).toBeNull();
  });
});

describe('TMDB_GENRES', () => {
  it('should have common genre mappings', () => {
    expect(TMDB_GENRES[28]).toBe('Action');
    expect(TMDB_GENRES[35]).toBe('Comedy');
    expect(TMDB_GENRES[18]).toBe('Drama');
    expect(TMDB_GENRES[27]).toBe('Horror');
  });
});
