import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { generateRoomCode } from '@/lib/utils';
import { discoverMovies, transformTMDBMovie } from '@/lib/tmdb';
import { getTMDBProviderIds } from '@/types';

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
    const { data: existing } = await supabase.from('rooms').select('id').eq('code', code).single();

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

  // Verify user is host and get room details
  const { data: room } = await supabase
    .from('rooms')
    .select('host_id, streaming_platforms')
    .eq('id', room_id)
    .single();

  if (!room || room.host_id !== user.id) {
    return NextResponse.json({ error: 'Only the host can update room status' }, { status: 403 });
  }

  // If starting room, fetch and add movies directly
  if (status === 'active') {
    try {
      // Get TMDB provider IDs from selected platforms
      const providerIds = getTMDBProviderIds(room.streaming_platforms || []);
      console.log('Filtering by streaming providers:', providerIds);

      // Fetch movies from TMDB filtered by streaming platforms
      const allMovies = [];

      // Fetch 3 pages to get more variety
      for (const page of [1, 2, 3]) {
        const tmdbResponse = await discoverMovies({
          page,
          watchProviders: providerIds.length > 0 ? providerIds : undefined,
          watchRegion: 'US',
          sortBy: 'popularity.desc',
        });
        allMovies.push(...tmdbResponse.results);
        // Add small delay between requests to avoid 429
        if (page < 3) {
          await new Promise((resolve) => setTimeout(resolve, 250));
        }
      }

      // Transform and filter movies
      const movies = allMovies
        .map(transformTMDBMovie)
        .filter((movie) => movie.poster_url && movie.overview);

      console.log(`Fetched ${movies.length} movies from TMDB`);

      // Batch upsert movies into database (instead of one by one)
      const moviesToUpsert = movies.map((movie) => ({
        id: movie.id,
        title: movie.title,
        poster_url: movie.poster_url,
        overview: movie.overview,
        release_year: movie.release_year,
        genres: movie.genres,
        cached_at: new Date().toISOString(),
      }));

      const { error: upsertError } = await supabase
        .from('movies')
        .upsert(moviesToUpsert, { onConflict: 'id' });

      if (upsertError) {
        console.error('Error upserting movies:', upsertError);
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

      console.log(`Added ${roomMovies.length} movies to room ${room_id}`);
    } catch (error) {
      console.error('Failed to fetch movies from TMDB:', error);
      return NextResponse.json({ error: 'Failed to fetch movies' }, { status: 500 });
    }
  }

  const { error } = await supabase.from('rooms').update({ status }).eq('id', room_id);

  if (error) {
    return NextResponse.json({ error: 'Failed to update room' }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
