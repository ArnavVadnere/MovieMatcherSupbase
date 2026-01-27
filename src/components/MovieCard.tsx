'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Star } from 'lucide-react';
import type { Movie } from '@/types';

interface MovieCardProps {
  movie: Movie;
  swipeDirection?: 'left' | 'right' | null;
  rotation?: number;
  offsetX?: number;
  scale?: number;
}

export default function MovieCard({
  movie,
  swipeDirection,
  rotation = 0,
  offsetX = 0,
  scale = 1,
}: MovieCardProps) {
  // Calculate opacity for swipe indicators based on offset
  const indicatorOpacity = Math.min(Math.abs(offsetX) / 100, 1);

  return (
    <motion.div
      className="relative aspect-[2/3] w-full max-w-[380px] overflow-hidden rounded-3xl bg-surface-100 shadow-2xl shadow-black/40"
      style={{
        transform: `translateX(${offsetX}px) rotate(${rotation}deg) scale(${scale})`,
      }}
    >
      {/* Poster Image */}
      <div className="absolute inset-0">
        {movie.poster_url ? (
          <img
            src={movie.poster_url}
            alt={movie.title}
            className="h-full w-full object-cover"
            draggable={false}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-surface-200">
            <span className="text-4xl text-surface-400">No Image</span>
          </div>
        )}
      </div>

      {/* Gradient Overlays */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-transparent" />

      {/* Swipe Indicators - Subtle edge glow */}
      <AnimatePresence>
        {swipeDirection === 'right' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: indicatorOpacity }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 pointer-events-none"
            style={{
              background: 'linear-gradient(90deg, transparent 60%, rgba(16, 185, 129, 0.3) 100%)',
            }}
          />
        )}
        {swipeDirection === 'left' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: indicatorOpacity }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 pointer-events-none"
            style={{
              background: 'linear-gradient(270deg, transparent 60%, rgba(239, 68, 68, 0.3) 100%)',
            }}
          />
        )}
      </AnimatePresence>

      {/* Swipe Labels - Minimal */}
      <AnimatePresence>
        {swipeDirection === 'right' && indicatorOpacity > 0.3 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: indicatorOpacity, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="absolute right-6 top-6 rounded-lg border-2 border-emerald-400 px-4 py-2"
          >
            <span className="text-sm font-semibold uppercase tracking-wider text-emerald-400">
              Save
            </span>
          </motion.div>
        )}
        {swipeDirection === 'left' && indicatorOpacity > 0.3 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: indicatorOpacity, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="absolute left-6 top-6 rounded-lg border-2 border-red-400 px-4 py-2"
          >
            <span className="text-sm font-semibold uppercase tracking-wider text-red-400">
              Skip
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Movie Info */}
      <div className="absolute bottom-0 left-0 right-0 p-6">
        {/* Rating Badge */}
        {movie.rating && movie.rating > 0 && (
          <div className="mb-3 inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 backdrop-blur-sm">
            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
            <span className="text-xs font-medium text-white">
              {movie.rating.toFixed(1)}
            </span>
          </div>
        )}

        {/* Title */}
        <h2 className="mb-2 text-2xl font-semibold leading-tight text-white">
          {movie.title}
        </h2>

        {/* Year and Genres */}
        <div className="mb-3 flex flex-wrap items-center gap-2 text-sm text-white/60">
          {movie.release_year > 0 && (
            <>
              <span>{movie.release_year}</span>
              {movie.genres.length > 0 && <span className="text-white/30">·</span>}
            </>
          )}
          {movie.genres.slice(0, 2).map((genre, i) => (
            <span key={genre}>
              {genre}
              {i < Math.min(movie.genres.length, 2) - 1 && <span className="text-white/30">, </span>}
            </span>
          ))}
        </div>

        {/* Overview */}
        <p className="line-clamp-2 text-sm leading-relaxed text-white/50">
          {movie.overview}
        </p>
      </div>
    </motion.div>
  );
}
