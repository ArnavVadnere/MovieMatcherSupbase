import { redirect, notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import RoomClient from './RoomClient';

interface RoomPageProps {
  params: Promise<{ code: string }>;
}

export default async function RoomPage({ params }: RoomPageProps) {
  const { code } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login?redirect=/room/' + code);
  }

  // Get room with members
  const { data: room, error: roomError } = await supabase
    .from('rooms')
    .select(
      `
      *,
      host:users!rooms_host_id_fkey (
        id,
        display_name,
        avatar_url
      ),
      members:room_members (
        id,
        user_id,
        joined_at,
        user:users (
          id,
          display_name,
          avatar_url
        )
      )
    `
    )
    .eq('code', code.toUpperCase())
    .single();

  if (roomError || !room) {
    notFound();
  }

  // Get user profile
  const { data: profile } = await supabase.from('users').select('*').eq('id', user.id).single();

  // Check if user is already a member
  const isMember = room.members.some((m: { user_id: string }) => m.user_id === user.id);

  // If not a member and room is waiting, join automatically
  if (!isMember && room.status === 'waiting') {
    const { error: joinError } = await supabase.from('room_members').insert({
      room_id: room.id,
      user_id: user.id,
    });

    if (joinError) {
      console.error('Failed to join room:', joinError);
    } else {
      // Add the new member to the room data so they see themselves immediately
      const newMember = {
        id: crypto.randomUUID(),
        room_id: room.id,
        user_id: user.id,
        joined_at: new Date().toISOString(),
        user: profile || { id: user.id, display_name: 'User', avatar_url: null },
      };
      room.members.push(newMember);
    }
  }

  return (
    <RoomClient
      initialRoom={room}
      currentUser={
        profile || { id: user.id, display_name: 'User', avatar_url: null, created_at: '' }
      }
    />
  );
}
