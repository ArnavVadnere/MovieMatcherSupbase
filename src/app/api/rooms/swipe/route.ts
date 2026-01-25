import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

// POST /api/rooms/swipe - Record a swipe
export async function POST(request: NextRequest) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const { room_id, movie_id, liked } = body;

  if (!room_id || movie_id === undefined || liked === undefined) {
    return NextResponse.json(
      { error: 'Room ID, movie ID, and liked status are required' },
      { status: 400 }
    );
  }

  // Verify user is member of room
  const { data: membership } = await supabase
    .from('room_members')
    .select('id')
    .eq('room_id', room_id)
    .eq('user_id', user.id)
    .single();

  if (!membership) {
    return NextResponse.json({ error: 'You are not a member of this room' }, { status: 403 });
  }

  // Record swipe
  const { error: swipeError } = await supabase.from('swipes').insert({
    room_id,
    user_id: user.id,
    movie_id,
    liked,
  });

  if (swipeError) {
    console.error('Failed to record swipe:', swipeError);
    return NextResponse.json({ error: 'Failed to record swipe' }, { status: 500 });
  }

  // Check for match
  if (liked) {
    await checkForMatch(supabase, room_id, movie_id);
  }

  return NextResponse.json({ success: true });
}

async function checkForMatch(
  supabase: Awaited<ReturnType<typeof createClient>>,
  roomId: string,
  movieId: number
) {
  // Get room details
  const { data: room } = await supabase
    .from('rooms')
    .select('match_threshold')
    .eq('id', roomId)
    .single();

  if (!room) return;

  // Get all members
  const { data: members } = await supabase
    .from('room_members')
    .select('user_id')
    .eq('room_id', roomId);

  if (!members || members.length === 0) return;

  // Get swipes for this movie
  const { data: swipes } = await supabase
    .from('swipes')
    .select('user_id, liked')
    .eq('room_id', roomId)
    .eq('movie_id', movieId);

  if (!swipes) return;

  // Count likes
  const likes = swipes.filter((s) => s.liked).length;
  const totalMembers = members.length;
  const likePercentage = (likes / totalMembers) * 100;

  // Check if match threshold is met
  if (likePercentage >= room.match_threshold) {
    // Check if match already exists
    const { data: existingMatch } = await supabase
      .from('matches')
      .select('id')
      .eq('room_id', roomId)
      .eq('movie_id', movieId)
      .single();

    if (!existingMatch) {
      // Create match
      await supabase.from('matches').insert({
        room_id: roomId,
        movie_id: movieId,
      });
    }
  }
}
