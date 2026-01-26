'use client';

import { useState, useCallback } from 'react';
import { useDrag } from '@use-gesture/react';
import { X, Heart, Film, Users, LogOut } from 'lucide-react';
import type { Movie, RoomMember, User } from '@/types';
import MovieCard from './MovieCard';

interface SwipeContainerProps {
  movie: Movie;
  onSwipe: (movieId: number, liked: boolean) => void;
  onLeave: () => void;
  progress: { current: number; total: number };
  roomCode: string;
  members: (RoomMember & { user: User })[];
}

export default function SwipeContainer({
  movie,
  onSwipe,
  onLeave,
  progress,
  roomCode,
  members,
}: SwipeContainerProps) {
  console.log('SwipeContainer rendered with movie:', movie);
  const [swipeDirection, setSwipeDirection] = useState<'left' | 'right' | null>(null);
  const [offsetX, setOffsetX] = useState(0);
  const [rotation, setRotation] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  const SWIPE_THRESHOLD = 100;
  const ROTATION_FACTOR = 0.1;

  const handleSwipe = useCallback(
    (direction: 'left' | 'right') => {
      if (isAnimating) return;

      setIsAnimating(true);
      setSwipeDirection(direction);

      const targetX = direction === 'right' ? 500 : -500;
      const targetRotation = direction === 'right' ? 30 : -30;

      setOffsetX(targetX);
      setRotation(targetRotation);

      setTimeout(() => {
        onSwipe(movie.id, direction === 'right');
        setOffsetX(0);
        setRotation(0);
        setSwipeDirection(null);
        setIsAnimating(false);
      }, 300);
    },
    [movie.id, onSwipe, isAnimating]
  );

  const bind = useDrag(
    ({ down, movement: [mx], velocity: [vx], direction: [dx] }) => {
      if (isAnimating) return;

      if (down) {
        setOffsetX(mx);
        setRotation(mx * ROTATION_FACTOR);

        if (mx > SWIPE_THRESHOLD * 0.5) {
          setSwipeDirection('right');
        } else if (mx < -SWIPE_THRESHOLD * 0.5) {
          setSwipeDirection('left');
        } else {
          setSwipeDirection(null);
        }
      } else {
        // Released
        const shouldSwipe = Math.abs(mx) > SWIPE_THRESHOLD || Math.abs(vx) > 0.5;

        if (shouldSwipe) {
          const direction = dx > 0 ? 'right' : 'left';
          handleSwipe(direction);
        } else {
          // Reset position
          setOffsetX(0);
          setRotation(0);
          setSwipeDirection(null);
        }
      }
    },
    {
      axis: 'x',
      filterTaps: true,
      rubberband: true,
    }
  );

  return (
    <main className="flex min-h-screen flex-col">
      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-900/50 px-4 py-4">
        <div className="mx-auto flex max-w-lg items-center justify-between">
          <button
            onClick={onLeave}
            className="flex items-center gap-2 text-gray-400 transition-colors hover:text-white"
          >
            <LogOut className="h-4 w-4" />
            <span className="text-sm">Leave</span>
          </button>
          <div className="flex items-center gap-2">
            <Film className="h-5 w-5 text-red-500" />
            <span className="font-mono font-bold">{roomCode}</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <Users className="h-4 w-4" />
              <span>{members.length}</span>
            </div>
            <button
              onClick={onLeave}
              className="flex items-center gap-1 rounded-lg bg-gray-800 px-3 py-1.5 text-sm text-gray-400 transition-colors hover:bg-gray-700 hover:text-white"
            >
              <LogOut className="h-4 w-4" />
              Leave
            </button>
          </div>
        </div>
      </header>

      {/* Progress */}
      <div className="px-4 py-2">
        <div className="mx-auto max-w-lg">
          <div className="mb-1 flex justify-between text-xs text-gray-500">
            <span>
              {progress.current} of {progress.total}
            </span>
            <span>{Math.round((progress.current / progress.total) * 100)}%</span>
          </div>
          <div className="h-1 overflow-hidden rounded-full bg-gray-800">
            <div
              className="h-full bg-red-500 transition-all"
              style={{ width: `${(progress.current / progress.total) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Card Container */}
      <div className="flex flex-1 items-center justify-center px-4 py-8">
        <div
          {...bind()}
          className="w-full max-w-[400px] touch-none select-none"
          style={{
            cursor: isAnimating ? 'default' : 'grab',
          }}
        >
          <MovieCard
            movie={movie}
            swipeDirection={swipeDirection}
            rotation={rotation}
            offsetX={offsetX}
          />
        </div>
      </div>

      {/* Action Buttons */}
      <div className="border-t border-gray-800 bg-gray-900/50 px-4 py-6">
        <div className="mx-auto flex max-w-lg justify-center gap-8">
          <button
            onClick={() => handleSwipe('left')}
            disabled={isAnimating}
            className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-red-500 text-red-500 transition-all hover:bg-red-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Pass"
          >
            <X className="h-8 w-8" />
          </button>
          <button
            onClick={() => handleSwipe('right')}
            disabled={isAnimating}
            className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-green-500 text-green-500 transition-all hover:bg-green-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Like"
          >
            <Heart className="h-8 w-8" />
          </button>
        </div>
        <p className="mt-4 text-center text-sm text-gray-500">Swipe right to like, left to pass</p>
      </div>
    </main>
  );
}
