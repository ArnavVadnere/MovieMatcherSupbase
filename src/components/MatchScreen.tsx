'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Star, X } from 'lucide-react';
import type { Movie } from '@/types';

interface MatchScreenProps {
  movie: Movie;
  onDismiss: () => void;
}

export default function MatchScreen({ movie, onDismiss }: MatchScreenProps) {
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-surface-950"
      >
        {/* Background - Blurred poster */}
        <div className="absolute inset-0 overflow-hidden">
          {movie.poster_url && (
            <motion.img
              initial={{ scale: 1.1, opacity: 0 }}
              animate={{ scale: 1, opacity: 0.15 }}
              transition={{ duration: 1.2, ease: 'easeOut' }}
              src={movie.poster_url}
              alt=""
              className="h-full w-full object-cover blur-3xl"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-surface-950/80 via-surface-950/60 to-surface-950" />
        </div>

        {/* Close Button */}
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          onClick={onDismiss}
          className="absolute right-6 top-6 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-surface-800/50 text-surface-400 backdrop-blur-sm transition-colors hover:bg-surface-700/50 hover:text-surface-200"
        >
          <X className="h-5 w-5" />
        </motion.button>

        {/* Content */}
        <div className="relative z-10 flex flex-col items-center px-6 py-12">
          {/* Match Label */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="mb-8 text-center"
          >
            <p className="mb-1 text-xs font-medium uppercase tracking-[0.3em] text-accent-400">
              Everyone agreed
            </p>
            <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              It&apos;s a match
            </h1>
          </motion.div>

          {/* Movie Poster */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="relative mb-8"
          >
            {/* Glow effect behind poster */}
            <div className="absolute -inset-4 rounded-3xl bg-accent-500/20 blur-2xl" />

            {/* Poster */}
            <div className="relative aspect-[2/3] w-64 overflow-hidden rounded-2xl shadow-2xl shadow-black/50 sm:w-72">
              {movie.poster_url ? (
                <img
                  src={movie.poster_url}
                  alt={movie.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-surface-800">
                  <span className="text-surface-400">No poster</span>
                </div>
              )}

              {/* Rating badge */}
              {movie.rating && movie.rating > 0 && (
                <div className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-black/60 px-2.5 py-1 backdrop-blur-sm">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  <span className="text-sm font-medium text-white">
                    {movie.rating.toFixed(1)}
                  </span>
                </div>
              )}
            </div>
          </motion.div>

          {/* Movie Info */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.6 }}
            className="mb-8 max-w-sm text-center"
          >
            <h2 className="mb-2 text-2xl font-semibold text-white">
              {movie.title}
            </h2>

            <div className="flex flex-wrap items-center justify-center gap-2 text-sm text-surface-400">
              {movie.release_year > 0 && (
                <span>{movie.release_year}</span>
              )}
              {movie.release_year > 0 && movie.genres.length > 0 && (
                <span className="text-surface-600">·</span>
              )}
              {movie.genres.slice(0, 2).map((genre, i) => (
                <span key={genre}>
                  {genre}
                  {i < Math.min(movie.genres.length, 2) - 1 && (
                    <span className="text-surface-600">, </span>
                  )}
                </span>
              ))}
            </div>
          </motion.div>


          {/* Actions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.6 }}
            className="flex w-full max-w-xs flex-col gap-3"
          >
            <button
              onClick={onDismiss}
              className="flex items-center justify-center gap-2 rounded-xl bg-accent-500 py-4 text-sm font-medium text-white transition-all duration-200 hover:bg-accent-400 hover:shadow-glow"
            >
              Continue swiping
            </button>

          </motion.div>
        </div>

        {/* Subtle animated ring */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: [0, 0.5, 0], scale: [0.8, 1.2, 1.4] }}
          transition={{ delay: 0.3, duration: 2, ease: 'easeOut' }}
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
        >
          <div className="h-96 w-96 rounded-full border border-accent-500/30" />
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
