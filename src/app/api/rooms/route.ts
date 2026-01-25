import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { generateRoomCode } from '@/lib/utils';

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

  // If starting room, fetch and add movies
  if (status === 'active') {
    // Fetch movies from TMDB and add to room
    const moviesResponse = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/movies/fetch`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ room_id }),
    });

    if (!moviesResponse.ok) {
      console.error('Failed to fetch movies for room');
    }
  }

  const { error } = await supabase
    .from('rooms')
    .update({ status })
    .eq('id', room_id);

  if (error) {
    return NextResponse.json({ error: 'Failed to update room' }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
