'use client';

import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { Room, RoomMember, User, Match, Movie } from '@/types';

interface RoomWithDetails extends Room {
  host: User;
  members: (RoomMember & { user: User })[];
}

interface UseRoomOptions {
  initialRoom: RoomWithDetails;
  onMatchFound?: (match: Match & { movie: Movie }) => void;
}

interface UseRoomReturn {
  room: RoomWithDetails;
  isHost: boolean;
  startRoom: () => Promise<void>;
  leaveRoom: () => Promise<void>;
}

export function useRoom(currentUser: User, options: UseRoomOptions): UseRoomReturn {
  const { initialRoom, onMatchFound } = options;
  const [room, setRoom] = useState<RoomWithDetails>(initialRoom);
  const supabase = createClient();

  const isHost = room.host_id === currentUser.id;

  // Subscribe to room changes
  useEffect(() => {
    const channel = supabase
      .channel(`room:${room.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'rooms',
          filter: `id=eq.${room.id}`,
        },
        (payload) => {
          if (payload.eventType === 'UPDATE') {
            setRoom((prev) => ({ ...prev, ...payload.new }));
          }
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'room_members',
          filter: `room_id=eq.${room.id}`,
        },
        async () => {
          // Refetch members when changes occur
          const { data } = await supabase
            .from('room_members')
            .select(
              `
              id,
              user_id,
              joined_at,
              user:users (
                id,
                display_name,
                avatar_url
              )
            `
            )
            .eq('room_id', room.id);

          if (data) {
            const members = (
              data as unknown as Array<{
                id: string;
                user_id: string;
                joined_at: string;
                user:
                  | Array<{
                      id: string;
                      display_name: string | null;
                      avatar_url: string | null;
                    }>
                  | {
                      id: string;
                      display_name: string | null;
                      avatar_url: string | null;
                    };
              }>
            ).map((m) => ({
              ...m,
              room_id: room.id,
              user: Array.isArray(m.user) ? m.user[0] : m.user,
            })) as (RoomMember & { user: User })[];
            setRoom((prev) => ({ ...prev, members }));
          }
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'matches',
          filter: `room_id=eq.${room.id}`,
        },
        async (payload) => {
          if (onMatchFound) {
            // Fetch movie details for the match
            const { data: movieData } = await supabase
              .from('movies')
              .select('*')
              .eq('id', payload.new.movie_id)
              .single();

            if (movieData) {
              onMatchFound({ ...payload.new, movie: movieData } as Match & {
                movie: Movie;
              });
            }
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [room.id, supabase, onMatchFound]);

  const startRoom = useCallback(async () => {
    const response = await fetch('/api/rooms', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ room_id: room.id, status: 'active' }),
    });

    if (!response.ok) {
      throw new Error('Failed to start room');
    }
  }, [room.id]);

  const leaveRoom = useCallback(async () => {
    await fetch('/api/rooms/leave', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ room_id: room.id }),
    });
  }, [room.id]);

  return {
    room,
    isHost,
    startRoom,
    leaveRoom,
  };
}
