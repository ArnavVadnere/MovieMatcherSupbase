import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getPopularMovies, transformTMDBMovie } from '@/lib/tmdb';

// POST /api/movies/fetch - Fetch movies from TMDB and add to room
export async function POST(request: NextRequest) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const { room_id } = body;

  if (!room_id) {
    return NextResponse.json({ error: 'Room ID is required' }, { status: 400 });
  }

  // Verify user is host
  const { data: room } = await supabase
    .from('rooms')
    .select('host_id, streaming_platforms')
    .eq('id', room_id)
    .single();

  if (!room || room.host_id !== user.id) {
    return NextResponse.json({ error: 'Only the host can fetch movies' }, { status: 403 });
  }

  try {
    // Fetch popular movies from TMDB (multiple pages)
    const pages = [1, 2, 3];
    const allMovies = [];

    for (const page of pages) {
      const tmdbResponse = await getPopularMovies(page);
      allMovies.push(...tmdbResponse.results);
    }

    // Transform and filter movies
    const movies = allMovies
      .map(transformTMDBMovie)
      .filter((movie) => movie.poster_url && movie.overview);

    // Upsert movies into database
    for (const movie of movies) {
      await supabase.from('movies').upsert(
        {
          id: movie.id,
          title: movie.title,
          poster_url: movie.poster_url,
          overview: movie.overview,
          release_year: movie.release_year,
          genres: movie.genres,
          cached_at: new Date().toISOString(),
        },
        { onConflict: 'id' }
      );
    }

    // Add movies to room_movies
    const roomMovies = movies.map((movie, index) => ({
      room_id,
      movie_id: movie.id,
      order_index: index,
    }));

    // Delete existing room movies first
    await supabase.from('room_movies').delete().eq('room_id', room_id);

    // Insert new room movies
    const { error: insertError } = await supabase.from('room_movies').insert(roomMovies);

    if (insertError) {
      console.error('Failed to insert room movies:', insertError);
      return NextResponse.json({ error: 'Failed to add movies to room' }, { status: 500 });
    }

    return NextResponse.json({ success: true, count: movies.length });
  } catch (error) {
    console.error('Failed to fetch movies from TMDB:', error);
    return NextResponse.json({ error: 'Failed to fetch movies' }, { status: 500 });
  }
}
