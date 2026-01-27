'use client';

import { motion } from 'framer-motion';
import { Star, Clock, ArrowRight } from 'lucide-react';
import type { Match, Movie, RoomMember, User } from '@/types';

interface SessionRecapProps {
  matches: (Match & { movie: Movie })[];
  members: (RoomMember & { user: User })[];
  sessionDuration?: number; // in minutes
  onClose: () => void;
}

export default function SessionRecap({
  matches,
  members,
  sessionDuration = 0,
  onClose,
}: SessionRecapProps) {
  const formatDuration = (minutes: number) => {
    if (minutes < 1) return 'Less than a minute';
    if (minutes === 1) return '1 minute';
    if (minutes < 60) return `${minutes} minutes`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  return (
    <main className="min-h-screen bg-surface-950">
      {/* Background gradient */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-1/2 top-1/4 h-[800px] w-[800px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent-500/10 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-lg px-6 py-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-10 text-center"
        >
          <p className="mb-2 text-xs font-medium uppercase tracking-[0.3em] text-accent-400">
            Session complete
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-white">
            Your recap
          </h1>
        </motion.div>

        {/* Stats Row */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="mb-10 grid grid-cols-3 gap-4"
        >
          <div className="rounded-2xl bg-surface-900/50 p-4 text-center backdrop-blur-sm">
            <div className="mb-1 text-2xl font-semibold text-white">
              {matches.length}
            </div>
            <div className="text-2xs uppercase tracking-wider text-surface-400">
              Matches
            </div>
          </div>
          <div className="rounded-2xl bg-surface-900/50 p-4 text-center backdrop-blur-sm">
            <div className="mb-1 text-2xl font-semibold text-white">
              {members.length}
            </div>
            <div className="text-2xs uppercase tracking-wider text-surface-400">
              People
            </div>
          </div>
          <div className="rounded-2xl bg-surface-900/50 p-4 text-center backdrop-blur-sm">
            <div className="mb-1 flex items-center justify-center text-xl font-semibold text-white">
              <Clock className="mr-1 h-4 w-4" />
              {sessionDuration || '--'}
            </div>
            <div className="text-2xs uppercase tracking-wider text-surface-400">
              Minutes
            </div>
          </div>
        </motion.div>

        {/* Matches Section */}
        {matches.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="mb-10"
          >
            <h2 className="mb-4 text-sm font-medium text-surface-400">
              Movies everyone loved
            </h2>
            <div className="space-y-3">
              {matches.map((match, index) => (
                <motion.div
                  key={match.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + index * 0.1 }}
                  className="group flex items-center gap-4 rounded-xl bg-surface-900/50 p-3 backdrop-blur-sm transition-colors hover:bg-surface-800/50"
                >
                  {/* Poster thumbnail */}
                  <div className="h-16 w-11 flex-shrink-0 overflow-hidden rounded-lg bg-surface-800">
                    {match.movie.poster_url ? (
                      <img
                        src={match.movie.poster_url}
                        alt={match.movie.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-xs text-surface-500">
                        N/A
                      </div>
                    )}
                  </div>

                  {/* Movie info */}
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-sm font-medium text-white">
                      {match.movie.title}
                    </h3>
                    <div className="mt-0.5 flex items-center gap-2 text-xs text-surface-400">
                      {match.movie.release_year > 0 && (
                        <span>{match.movie.release_year}</span>
                      )}
                      {match.movie.rating && match.movie.rating > 0 && (
                        <span className="flex items-center gap-0.5">
                          <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                          {match.movie.rating.toFixed(1)}
                        </span>
                      )}
                    </div>
                  </div>

                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* No matches message */}
        {matches.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="mb-10 rounded-2xl bg-surface-900/50 p-8 text-center backdrop-blur-sm"
          >
            <p className="text-surface-400">
              No matches this session. Try again with different preferences.
            </p>
          </motion.div>
        )}

        {/* Participants */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.6 }}
          className="mb-10"
        >
          <h2 className="mb-4 text-sm font-medium text-surface-400">
            Participants
          </h2>
          <div className="flex -space-x-2">
            {members.map((member, i) => (
              <div
                key={member.id}
                className="relative h-10 w-10 rounded-full border-2 border-surface-950 bg-surface-800"
                style={{ zIndex: members.length - i }}
              >
                {member.user.avatar_url ? (
                  <img
                    src={member.user.avatar_url}
                    alt={member.user.display_name || 'User'}
                    className="h-full w-full rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-sm font-medium text-surface-400">
                    {(member.user.display_name || 'U').charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
            ))}
          </div>
        </motion.div>

        {/* Action */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.6 }}
        >
          <button
            onClick={onClose}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent-500 py-4 text-sm font-medium text-white transition-all duration-200 hover:bg-accent-400 hover:shadow-glow"
          >
            <span>Back to home</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </motion.div>
      </div>
    </main>
  );
}
