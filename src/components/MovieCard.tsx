'use client';

import Image from 'next/image';
import { Star, Calendar } from 'lucide-react';
import type { Movie } from '@/types';
import { cn } from '@/lib/utils';

interface MovieCardProps {
  movie: Movie;
  swipeDirection?: 'left' | 'right' | null;
  rotation?: number;
  offsetX?: number;
}

export default function MovieCard({
  movie,
  swipeDirection,
  rotation = 0,
  offsetX = 0,
}: MovieCardProps) {
  console.log('MovieCard rendering:', { movie, offsetX, rotation }); // ADD THIS
  return (
    <div
      className={cn(
        'relative h-[600px] w-full max-w-[400px] overflow-hidden rounded-3xl bg-gray-900 shadow-2xl transition-all',
        swipeDirection === 'right' && 'ring-4 ring-green-500',
        swipeDirection === 'left' && 'ring-4 ring-red-500'
      )}
      style={{
        transform: `translateX(${offsetX}px) rotate(${rotation}deg)`,
      }}
    >
      {/* Poster Image */}
      <div className="relative h-[70%] w-full">
        {movie.poster_url ? (
          <Image
            src={movie.poster_url}
            alt={movie.title}
            fill
            sizes="(max-width: 768px) 100vw, 400px"
            className="object-cover"
            priority
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-gray-800">
            <span className="text-6xl">🎬</span>
          </div>
        )}

        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-transparent to-transparent" />

        {/* Swipe Indicators */}
        {swipeDirection === 'right' && (
          <div className="absolute left-6 top-6 rotate-[-20deg] rounded-lg border-4 border-green-500 px-4 py-2">
            <span className="text-2xl font-bold text-green-500">LIKE</span>
          </div>
        )}
        {swipeDirection === 'left' && (
          <div className="absolute right-6 top-6 rotate-[20deg] rounded-lg border-4 border-red-500 px-4 py-2">
            <span className="text-2xl font-bold text-red-500">NOPE</span>
          </div>
        )}
      </div>

      {/* Movie Info */}
      <div className="absolute bottom-0 left-0 right-0 p-6">
        <h2 className="mb-2 text-2xl font-bold">{movie.title}</h2>

        <div className="mb-3 flex items-center gap-4 text-sm text-gray-400">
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
        <div className="mb-3 flex flex-wrap gap-2">
          {movie.genres.slice(0, 3).map((genre) => (
            <span key={genre} className="rounded-full bg-gray-800 px-3 py-1 text-xs">
              {genre}
            </span>
          ))}
        </div>

        {/* Overview */}
        <p className="line-clamp-3 text-sm text-gray-400">{movie.overview}</p>
      </div>
    </div>
  );
}
