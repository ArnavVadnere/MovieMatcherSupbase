import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

// GET /api/movies?room_id=xxx - Get movies for a room
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const roomId = searchParams.get('room_id');

  if (!roomId) {
    return NextResponse.json({ error: 'Room ID is required' }, { status: 400 });
  }

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Get movies for this room
  const { data: roomMovies, error } = await supabase
    .from('room_movies')
    .select(
      `
      id,
      order_index,
      movie:movies (
        id,
        title,
        poster_url,
        overview,
        release_year,
        genres,
        rating,
        cached_at
      )
    `
    )
    .eq('room_id', roomId)
    .order('order_index');

  if (error) {
    console.error('Failed to fetch room movies:', error);
    return NextResponse.json({ error: 'Failed to fetch movies' }, { status: 500 });
  }

  if (!roomMovies || roomMovies.length === 0) {
    return NextResponse.json({ movies: [] });
  }

  // Get user's existing swipes to filter out already swiped movies
  const { data: swipes } = await supabase
    .from('swipes')
    .select('movie_id')
    .eq('room_id', roomId)
    .eq('user_id', user.id);

  const swipedMovieIds = new Set(swipes?.map((s) => s.movie_id) || []);

  // Filter out already swiped movies and extract movie data
  interface MovieData {
    id: number;
    [key: string]: unknown;
  }

  const movies = (roomMovies as unknown as Array<{ movie: MovieData | MovieData[] | null }> | null)
    ?.map((rm) => {
      // Handle both single object and array response from Supabase join
      const movie = Array.isArray(rm.movie) ? rm.movie[0] : rm.movie;
      return movie;
    })
    .filter(
      (movie): movie is MovieData =>
        movie !== null && movie !== undefined && !swipedMovieIds.has(movie.id)
    );

  return NextResponse.json({ movies: movies || [] });
}
