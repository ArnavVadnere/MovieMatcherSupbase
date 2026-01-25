'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Star, Calendar, X } from 'lucide-react';
import type { Movie } from '@/types';
import Confetti from './Confetti';

interface MatchScreenProps {
  movie: Movie;
  onDismiss: () => void;
}

export default function MatchScreen({ movie, onDismiss }: MatchScreenProps) {
  const [showConfetti, setShowConfetti] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowConfetti(false);
    }, 5000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
      >
        {showConfetti && <Confetti />}

        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
          className="relative w-full max-w-md text-center"
        >
          {/* Close Button */}
          <button
            onClick={onDismiss}
            className="absolute -right-2 -top-2 z-10 rounded-full bg-gray-800 p-2 transition-colors hover:bg-gray-700"
          >
            <X className="h-5 w-5" />
          </button>

          {/* Match Text */}
          <motion.div
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="mb-6"
          >
            <div className="mb-2 flex items-center justify-center gap-2">
              <Sparkles className="h-8 w-8 text-yellow-500" />
              <span className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-500 to-red-500">
                It&apos;s a Match!
              </span>
              <Sparkles className="h-8 w-8 text-yellow-500" />
            </div>
            <p className="text-gray-400">Everyone wants to watch this movie!</p>
          </motion.div>

          {/* Movie Card */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="overflow-hidden rounded-2xl bg-gray-900"
          >
            {/* Poster */}
            <div className="relative h-64 w-full">
              {movie.poster_url ? (
                <Image
                  src={movie.poster_url}
                  alt={movie.title}
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center bg-gray-800">
                  <span className="text-6xl">🎬</span>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-transparent to-transparent" />
            </div>

            {/* Info */}
            <div className="p-6">
              <h2 className="mb-2 text-2xl font-bold">{movie.title}</h2>

              <div className="mb-4 flex items-center justify-center gap-4 text-sm text-gray-400">
                {movie.release_year > 0 && (
                  <span className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    {movie.release_year}
                  </span>
                )}
                {movie.rating && (
                  <span className="flex items-center gap-1">
                    <Star className="h-4 w-4 fill-yellow-500 text-yellow-500" />
                    {movie.rating.toFixed(1)}
                  </span>
                )}
              </div>

              {/* Genres */}
              <div className="mb-4 flex flex-wrap justify-center gap-2">
                {movie.genres.slice(0, 3).map((genre) => (
                  <span
                    key={genre}
                    className="rounded-full bg-gray-800 px-3 py-1 text-xs"
                  >
                    {genre}
                  </span>
                ))}
              </div>

              <p className="line-clamp-3 text-sm text-gray-400">{movie.overview}</p>
            </div>
          </motion.div>

          {/* Continue Button */}
          <motion.button
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.8 }}
            onClick={onDismiss}
            className="mt-6 w-full rounded-lg bg-gradient-to-r from-yellow-500 to-red-500 px-6 py-4 font-semibold transition-all hover:shadow-lg hover:shadow-red-500/25"
          >
            Keep Swiping
          </motion.button>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
