import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

// POST /api/rooms/leave - Leave a room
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

  // Remove user from room
  const { error } = await supabase
    .from('room_members')
    .delete()
    .eq('room_id', room_id)
    .eq('user_id', user.id);

  if (error) {
    console.error('Failed to leave room:', error);
    return NextResponse.json({ error: 'Failed to leave room' }, { status: 500 });
  }

  // Check if user was host and room is empty
  const { data: room } = await supabase
    .from('rooms')
    .select('host_id')
    .eq('id', room_id)
    .single();

  if (room && room.host_id === user.id) {
    // Check remaining members
    const { data: remainingMembers } = await supabase
      .from('room_members')
      .select('user_id')
      .eq('room_id', room_id)
      .limit(1);

    if (remainingMembers && remainingMembers.length > 0) {
      // Transfer host to first remaining member
      await supabase
        .from('rooms')
        .update({ host_id: remainingMembers[0].user_id })
        .eq('id', room_id);
    } else {
      // No remaining members, mark room as completed
      await supabase
        .from('rooms')
        .update({ status: 'completed' })
        .eq('id', room_id);
    }
  }

  return NextResponse.json({ success: true });
}
