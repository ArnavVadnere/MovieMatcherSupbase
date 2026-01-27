'use client';

import { useState, useCallback } from 'react';
import { useDrag } from '@use-gesture/react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Heart, ArrowLeft } from 'lucide-react';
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
  const [swipeDirection, setSwipeDirection] = useState<'left' | 'right' | null>(null);
  const [offsetX, setOffsetX] = useState(0);
  const [rotation, setRotation] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  const SWIPE_THRESHOLD = 80;
  const ROTATION_FACTOR = 0.08;

  const handleSwipe = useCallback(
    (direction: 'left' | 'right') => {
      if (isAnimating) return;

      setIsAnimating(true);
      setSwipeDirection(direction);

      const targetX = direction === 'right' ? 400 : -400;
      const targetRotation = direction === 'right' ? 20 : -20;

      setOffsetX(targetX);
      setRotation(targetRotation);

      setTimeout(() => {
        onSwipe(movie.id, direction === 'right');
        setOffsetX(0);
        setRotation(0);
        setSwipeDirection(null);
        setIsAnimating(false);
      }, 250);
    },
    [movie.id, onSwipe, isAnimating]
  );

  const bind = useDrag(
    ({ down, movement: [mx], velocity: [vx], direction: [dx] }) => {
      if (isAnimating) return;

      if (down) {
        setOffsetX(mx);
        setRotation(mx * ROTATION_FACTOR);

        if (mx > SWIPE_THRESHOLD * 0.4) {
          setSwipeDirection('right');
        } else if (mx < -SWIPE_THRESHOLD * 0.4) {
          setSwipeDirection('left');
        } else {
          setSwipeDirection(null);
        }
      } else {
        const shouldSwipe = Math.abs(mx) > SWIPE_THRESHOLD || Math.abs(vx) > 0.4;

        if (shouldSwipe) {
          const direction = dx > 0 ? 'right' : 'left';
          handleSwipe(direction);
        } else {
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

  const progressPercent = Math.round((progress.current / progress.total) * 100);

  return (
    <main className="flex min-h-screen flex-col bg-surface-0">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-surface-200/50 bg-surface-0/80 backdrop-blur-xl safe-top">
        <div className="mx-auto flex max-w-lg items-center justify-between px-4 py-3">
          <button
            onClick={onLeave}
            className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-surface-500 transition-colors hover:bg-surface-100 hover:text-surface-700"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="text-sm">Exit</span>
          </button>

          <span className="font-mono text-sm font-medium text-surface-600">{roomCode}</span>

          {/* Member Avatars */}
          <div className="flex -space-x-2">
            {members.slice(0, 4).map((member, i) => (
              <div
                key={member.id}
                className="relative h-7 w-7 rounded-full border-2 border-surface-0 bg-surface-200"
                style={{ zIndex: members.length - i }}
              >
                {member.user.avatar_url ? (
                  <img
                    src={member.user.avatar_url}
                    alt={member.user.display_name || 'User'}
                    className="h-full w-full rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-2xs font-medium text-surface-500">
                    {(member.user.display_name || 'U').charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
            ))}
            {members.length > 4 && (
              <div className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-surface-0 bg-surface-200 text-2xs font-medium text-surface-500">
                +{members.length - 4}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Progress Bar - Ultra minimal */}
      <div className="px-4 py-2">
        <div className="mx-auto max-w-lg">
          <div className="h-0.5 overflow-hidden rounded-full bg-surface-200">
            <motion.div
              className="h-full bg-accent-500"
              initial={{ width: 0 }}
              animate={{ width: `${progressPercent}%` }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
            />
          </div>
          <div className="mt-1.5 flex justify-between">
            <span className="text-2xs text-surface-400">
              {progress.current} of {progress.total}
            </span>
            <span className="text-2xs text-surface-400">{progressPercent}%</span>
          </div>
        </div>
      </div>

      {/* Card Container */}
      <div className="relative flex flex-1 items-center justify-center px-4 py-4">
        {/* Background hint cards for depth */}
        <div className="pointer-events-none absolute">
          <div
            className="h-[520px] w-[340px] rounded-3xl bg-surface-100 opacity-30"
            style={{ transform: 'scale(0.92) translateY(16px)' }}
          />
        </div>

        {/* Main swipeable card */}
        <AnimatePresence mode="wait">
          <motion.div
            key={movie.id}
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="relative w-full max-w-[380px]"
          >
            <div
              {...bind()}
              className="touch-none select-none"
              style={{ cursor: isAnimating ? 'default' : 'grab' }}
            >
              <MovieCard
                movie={movie}
                swipeDirection={swipeDirection}
                rotation={rotation}
                offsetX={offsetX}
              />
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Action Buttons - Minimal */}
      <div className="border-t border-surface-200/50 bg-surface-0 px-4 py-5 safe-bottom">
        <div className="mx-auto flex max-w-lg items-center justify-center gap-6">
          <motion.button
            onClick={() => handleSwipe('left')}
            disabled={isAnimating}
            whileTap={{ scale: 0.95 }}
            className="flex h-14 w-14 items-center justify-center rounded-full bg-surface-100 text-surface-500 transition-all hover:bg-red-500/10 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Skip"
          >
            <X className="h-6 w-6" strokeWidth={2.5} />
          </motion.button>

          <motion.button
            onClick={() => handleSwipe('right')}
            disabled={isAnimating}
            whileTap={{ scale: 0.95 }}
            className="flex h-16 w-16 items-center justify-center rounded-full bg-accent-500 text-white shadow-glow transition-all hover:bg-accent-400 hover:shadow-glow-lg disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Save"
          >
            <Heart className="h-7 w-7" strokeWidth={2.5} />
          </motion.button>

          <motion.button
            onClick={() => handleSwipe('left')}
            disabled={isAnimating}
            whileTap={{ scale: 0.95 }}
            className="flex h-14 w-14 items-center justify-center rounded-full bg-surface-100 text-surface-500 opacity-0 transition-all disabled:cursor-not-allowed"
            aria-label="Hidden"
          >
            {/* Spacer for symmetry */}
          </motion.button>
        </div>
      </div>
    </main>
  );
}
