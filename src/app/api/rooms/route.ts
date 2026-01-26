import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { generateRoomCode } from '@/lib/utils';
import { getPopularMovies, getTopRatedMovies, getNowPlayingMovies, transformTMDBMovie } from '@/lib/tmdb';

// Fisher-Yates shuffle
function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

// GET /api/rooms?code=ABC123
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');

  if (!code) {
    return NextResponse.json({ error: 'Room code is required' }, { status: 400 });
  }

  const supabase = await createClient();

  const { data: room, error } = await supabase
    .from('rooms')
    .select('*')
    .eq('code', code.toUpperCase())
    .single();

  if (error || !room) {
    return NextResponse.json({ error: 'Room not found' }, { status: 404 });
  }

  return NextResponse.json({ room });
}

// POST /api/rooms - Create a new room
export async function POST(request: NextRequest) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const { streaming_platforms, match_threshold } = body;

  if (!streaming_platforms || streaming_platforms.length === 0) {
    return NextResponse.json(
      { error: 'At least one streaming platform is required' },
      { status: 400 }
    );
  }

  // Generate unique room code
  let code = generateRoomCode();
  let attempts = 0;
  const maxAttempts = 10;

  while (attempts < maxAttempts) {
    const { data: existing } = await supabase
      .from('rooms')
      .select('id')
      .eq('code', code)
      .single();

    if (!existing) break;

    code = generateRoomCode();
    attempts++;
  }

  if (attempts === maxAttempts) {
    return NextResponse.json({ error: 'Failed to generate unique room code' }, { status: 500 });
  }

  // Create room
  const { data: room, error: roomError } = await supabase
    .from('rooms')
    .insert({
      code,
      host_id: user.id,
      status: 'waiting',
      match_threshold: match_threshold || 100,
      streaming_platforms,
    })
    .select()
    .single();

  if (roomError) {
    console.error('Failed to create room:', roomError);
    return NextResponse.json({ error: 'Failed to create room' }, { status: 500 });
  }

  // Add host as first member
  await supabase.from('room_members').insert({
    room_id: room.id,
    user_id: user.id,
  });

  return NextResponse.json({ room });
}

// PATCH /api/rooms - Update room status
export async function PATCH(request: NextRequest) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const { room_id, status } = body;

  if (!room_id || !status) {
    return NextResponse.json({ error: 'Room ID and status are required' }, { status: 400 });
  }

  // Verify user is host
  const { data: room } = await supabase
    .from('rooms')
    .select('host_id')
    .eq('id', room_id)
    .single();

  if (!room || room.host_id !== user.id) {
    return NextResponse.json({ error: 'Only the host can update room status' }, { status: 403 });
  }

  // If starting room, fetch and add movies directly (no internal fetch needed)
  if (status === 'active') {
    try {
      // Fetch movies from multiple TMDB endpoints with random pages for variety
      const allMovies = [];

      // Get random pages (TMDB has up to 500 pages of popular movies)
      const getRandomPage = () => Math.floor(Math.random() * 20) + 1; // Pages 1-20

      // Fetch from different endpoints for variety
      const fetchPromises = [
        getPopularMovies(getRandomPage()),
        getTopRatedMovies(getRandomPage()),
        getNowPlayingMovies(1), // Now playing has fewer pages
      ];

      const responses = await Promise.all(fetchPromises);
      for (const response of responses) {
        allMovies.push(...response.results);
      }

      // Remove duplicates by movie ID
      const uniqueMoviesMap = new Map();
      for (const movie of allMovies) {
        if (!uniqueMoviesMap.has(movie.id)) {
          uniqueMoviesMap.set(movie.id, movie);
        }
      }
      const uniqueMovies = Array.from(uniqueMoviesMap.values());

      // Transform, filter, and shuffle movies
      const movies = shuffleArray(
        uniqueMovies
          .map(transformTMDBMovie)
          .filter((movie) => movie.poster_url && movie.overview)
      );

      // Upsert movies into database in bulk for better performance
      const movieRecords = movies.map((movie) => ({
        id: movie.id,
        title: movie.title,
        poster_url: movie.poster_url,
        overview: movie.overview,
        release_year: movie.release_year,
        genres: movie.genres,
        rating: movie.rating,
        cached_at: new Date().toISOString(),
      }));

      const { error: movieError } = await supabase
        .from('movies')
        .upsert(movieRecords, { onConflict: 'id' });

      if (movieError) {
        console.error('Failed to upsert movies:', movieError);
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
        return NextResponse.json({ error: 'Failed to set up movies for room' }, { status: 500 });
      }

      // Verify movies were inserted before proceeding
      const { count } = await supabase
        .from('room_movies')
        .select('*', { count: 'exact', head: true })
        .eq('room_id', room_id);

      if (!count || count === 0) {
        return NextResponse.json({ error: 'No movies available for room' }, { status: 500 });
      }
    } catch (error) {
      console.error('Failed to fetch movies from TMDB:', error);
      return NextResponse.json({ error: 'Failed to fetch movies' }, { status: 500 });
    }
  }

  // Only update status after movies are ready (if starting)
  const { error } = await supabase
    .from('rooms')
    .update({ status })
    .eq('id', room_id);

  if (error) {
    return NextResponse.json({ error: 'Failed to update room' }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
