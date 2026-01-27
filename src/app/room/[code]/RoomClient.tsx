'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import type { Room, RoomMember, User, Movie, Match } from '@/types';
import RoomLobby from '@/components/RoomLobby';
import SwipeContainer from '@/components/SwipeContainer';
import MatchScreen from '@/components/MatchScreen';
import SessionRecap from '@/components/SessionRecap';
import Toast, { type ToastMessage } from '@/components/Toast';

interface RoomWithDetails extends Room {
  host: User;
  members: (RoomMember & { user: User })[];
}

interface RoomClientProps {
  initialRoom: RoomWithDetails;
  currentUser: User;
}

export default function RoomClient({ initialRoom, currentUser }: RoomClientProps) {
  const router = useRouter();
  const [room, setRoom] = useState<RoomWithDetails>(initialRoom);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [currentMovieIndex, setCurrentMovieIndex] = useState(0);
  const [isLoadingMovies, setIsLoadingMovies] = useState(false);
  const [match, setMatch] = useState<Match | null>(null);
  const [showMatchScreen, setShowMatchScreen] = useState(false);
  const [sessionMatches, setSessionMatches] = useState<(Match & { movie: Movie })[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [sessionStartTime] = useState<Date>(new Date());

  const supabase = createClient();
  const previousMembersRef = useRef<Set<string>>(
    new Set(initialRoom.members.map((m) => m.user_id))
  );

  const isHost = room.host_id === currentUser.id;

  const addToast = useCallback((type: ToastMessage['type'], message: string) => {
    const id = crypto.randomUUID();
    setToasts((prev) => [...prev, { id, type, message }]);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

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
            // Transform the data to handle Supabase's nested array response
            const members = (
              data as unknown as Array<{
                id: string;
                user_id: string;
                joined_at: string;
                user:
                  | Array<{ id: string; display_name: string | null; avatar_url: string | null }>
                  | { id: string; display_name: string | null; avatar_url: string | null };
              }>
            ).map((m) => ({
              ...m,
              room_id: room.id,
              user: Array.isArray(m.user) ? m.user[0] : m.user,
            })) as (RoomMember & { user: User })[];

            // Detect who joined or left
            const newMemberIds = new Set(members.map((m) => m.user_id));
            const prevMemberIds = previousMembersRef.current;

            // Find new members (joined)
            for (const member of members) {
              if (!prevMemberIds.has(member.user_id) && member.user_id !== currentUser.id) {
                addToast('join', `${member.user.display_name || 'Someone'} joined the room`);
              }
            }

            // Find removed members (left)
            for (const prevId of prevMemberIds) {
              if (!newMemberIds.has(prevId) && prevId !== currentUser.id) {
                // Find the name from the previous room state
                const leftMember = room.members.find((m) => m.user_id === prevId);
                addToast('leave', `${leftMember?.user.display_name || 'Someone'} left the room`);
              }
            }

            // Update the ref
            previousMembersRef.current = newMemberIds;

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
          // Fetch movie details for the match
          const { data: movieData } = await supabase
            .from('movies')
            .select('*')
            .eq('id', payload.new.movie_id)
            .single();

          if (movieData) {
            const matchWithMovie = { ...payload.new, movie: movieData } as Match & { movie: Movie };
            setMatch(matchWithMovie);
            setShowMatchScreen(true);
            setSessionMatches((prev) => [...prev, matchWithMovie]);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [room.id, supabase, currentUser.id, addToast, room.members]);

  // Load movies when room becomes active
  const loadMovies = useCallback(
    async (retryCount = 0) => {
      setIsLoadingMovies(true);
      try {
        const response = await fetch(`/api/movies?room_id=${room.id}`);
        const data = await response.json();
        if (data.movies) {
          setMovies(data.movies);
          setIsLoadingMovies(false);
        } else {
          setIsLoadingMovies(false);
        }
      } catch (error) {
        console.error('Failed to load movies:', error);
        if (retryCount < 3) {
          setTimeout(() => loadMovies(retryCount + 1), 1000);
        } else {
          setIsLoadingMovies(false);
        }
      }
    },
    [room.id]
  );

  useEffect(() => {
    if (room.status === 'active' && movies.length === 0) {
      loadMovies();
    }
  }, [room.status, movies.length, loadMovies]);

  const handleStartRoom = async () => {
    try {
      const response = await fetch('/api/rooms', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ room_id: room.id, status: 'active' }),
      });

      if (!response.ok) {
        throw new Error('Failed to start room');
      }
    } catch (error) {
      console.error('Failed to start room:', error);
    }
  };

  const handleSwipe = async (movieId: number, liked: boolean) => {
    try {
      await fetch('/api/rooms/swipe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          room_id: room.id,
          movie_id: movieId,
          liked,
        }),
      });

      setCurrentMovieIndex((prev) => prev + 1);
    } catch (error) {
      console.error('Failed to record swipe:', error);
    }
  };

  const handleLeaveRoom = async () => {
    try {
      await fetch('/api/rooms/leave', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ room_id: room.id }),
      });
      router.push('/dashboard');
    } catch (error) {
      console.error('Failed to leave room:', error);
      router.push('/dashboard');
    }
  };

  const handleDismissMatch = () => {
    setShowMatchScreen(false);
    setMatch(null);
  };

  const getSessionDuration = () => {
    const now = new Date();
    const diffMs = now.getTime() - sessionStartTime.getTime();
    return Math.floor(diffMs / 60000);
  };

  // Show match screen if there's a match
  if (showMatchScreen && match?.movie) {
    return <MatchScreen movie={match.movie} onDismiss={handleDismissMatch} />;
  }

  // Show lobby if room is waiting
  if (room.status === 'waiting') {
    return (
      <>
        <RoomLobby
          room={room}
          currentUser={currentUser}
          isHost={isHost}
          onStart={handleStartRoom}
          onLeave={handleLeaveRoom}
        />
        <Toast toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  // Show swiping interface if room is active
  if (room.status === 'active') {
    const currentMovie = movies[currentMovieIndex];

    if (isLoadingMovies) {
      return (
        <main className="flex min-h-screen flex-col items-center justify-center bg-surface-950">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center"
          >
            <Loader2 className="mx-auto mb-4 h-10 w-10 animate-spin text-accent-500" />
            <p className="text-sm text-surface-400">Loading movies...</p>
          </motion.div>
        </main>
      );
    }

    if (!currentMovie) {
      // Show session recap when done swiping
      return (
        <SessionRecap
          matches={sessionMatches}
          members={room.members}
          sessionDuration={getSessionDuration()}
          onClose={() => router.push('/dashboard')}
        />
      );
    }

    return (
      <>
        <SwipeContainer
          movie={currentMovie}
          onSwipe={handleSwipe}
          onLeave={handleLeaveRoom}
          progress={{ current: currentMovieIndex + 1, total: movies.length }}
          roomCode={room.code}
          members={room.members}
        />
        <Toast toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  // Room completed - show recap
  return (
    <SessionRecap
      matches={sessionMatches}
      members={room.members}
      sessionDuration={getSessionDuration()}
      onClose={() => router.push('/dashboard')}
    />
  );
}
