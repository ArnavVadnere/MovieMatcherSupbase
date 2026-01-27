'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Copy, Check, ArrowLeft, Loader2 } from 'lucide-react';
import type { Room, RoomMember, User } from '@/types';

interface RoomWithDetails extends Room {
  host: User;
  members: (RoomMember & { user: User })[];
}

interface RoomLobbyProps {
  room: RoomWithDetails;
  currentUser: User;
  isHost: boolean;
  onStart: () => void;
  onLeave: () => void;
}

export default function RoomLobby({ room, currentUser, isHost, onStart, onLeave }: RoomLobbyProps) {
  const [copied, setCopied] = useState(false);
  const [isStarting, setIsStarting] = useState(false);

  const copyCode = async () => {
    await navigator.clipboard.writeText(room.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleStart = async () => {
    setIsStarting(true);
    await onStart();
  };

  const canStart = room.members.length >= 2;

  return (
    <main className="min-h-screen bg-gradient-premium">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-surface-200/50 bg-surface-0/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-lg items-center justify-between px-6 py-4">
          <button
            onClick={onLeave}
            className="flex items-center gap-2 text-sm text-surface-500 transition-colors hover:text-surface-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Leave
          </button>
          <span className="text-sm font-medium text-surface-500">Lobby</span>
          <div className="w-16" /> {/* Spacer for centering */}
        </div>
      </header>

      <div className="mx-auto max-w-lg px-6 py-8">
        {/* Room Code Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-12 text-center"
        >
          <p className="mb-3 text-xs font-medium uppercase tracking-widest text-surface-500">
            Session Code
          </p>
          <button
            onClick={copyCode}
            className="group relative mb-3 inline-flex items-center gap-4 rounded-2xl border border-surface-200/50 bg-surface-50 px-8 py-5 transition-all duration-200 hover:border-accent-500/30 hover:bg-surface-100"
          >
            <span className="font-mono text-3xl font-semibold tracking-[0.2em] text-surface-900">
              {room.code}
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface-200 transition-colors group-hover:bg-surface-300">
              {copied ? (
                <Check className="h-4 w-4 text-emerald-500" />
              ) : (
                <Copy className="h-4 w-4 text-surface-500" />
              )}
            </div>
          </button>
          <AnimatePresence>
            {copied && (
              <motion.p
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="text-xs text-emerald-500"
              >
                Copied to clipboard
              </motion.p>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Members Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mb-12"
        >
          <div className="mb-4 flex items-center justify-between">
            <p className="text-xs font-medium uppercase tracking-widest text-surface-500">
              Members
            </p>
            <span className="text-xs text-surface-400">
              {room.members.length} {room.members.length === 1 ? 'person' : 'people'}
            </span>
          </div>

          <div className="space-y-2">
            {room.members.map((member, index) => (
              <motion.div
                key={member.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="flex items-center gap-3 rounded-xl border border-surface-200/50 bg-surface-50 p-3"
              >
                {/* Avatar with presence indicator */}
                <div className="relative">
                  {member.user.avatar_url ? (
                    <img
                      src={member.user.avatar_url}
                      alt={member.user.display_name || 'User'}
                      className="h-10 w-10 rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-surface-200 text-sm font-medium text-surface-600">
                      {(member.user.display_name || 'U').charAt(0).toUpperCase()}
                    </div>
                  )}
                  {/* Online indicator */}
                  <div className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-surface-50 bg-emerald-500" />
                </div>

                {/* Name and role */}
                <div className="flex-1 min-w-0">
                  <p className="truncate text-sm font-medium text-surface-900">
                    {member.user.display_name || 'User'}
                    {member.user_id === currentUser.id && (
                      <span className="ml-2 text-xs text-surface-400">(you)</span>
                    )}
                  </p>
                  {member.user_id === room.host_id && (
                    <p className="text-2xs text-accent-500">Host</p>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Waiting State / Start Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="space-y-4"
        >
          {isHost ? (
            <>
              <button
                onClick={handleStart}
                disabled={!canStart || isStarting}
                className="relative w-full overflow-hidden rounded-xl bg-accent-500 py-4 text-sm font-medium text-white transition-all duration-300 hover:bg-accent-400 hover:shadow-glow disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:shadow-none"
              >
                {isStarting ? (
                  <span className="flex items-center justify-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Starting session...
                  </span>
                ) : (
                  'Start session'
                )}
              </button>
              {!canStart && (
                <p className="text-center text-xs text-surface-500">
                  Waiting for at least one more person
                </p>
              )}
            </>
          ) : (
            <div className="text-center">
              <div className="mb-3 flex justify-center">
                <motion.div
                  animate={{ opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                  className="h-2 w-2 rounded-full bg-accent-500"
                />
              </div>
              <p className="text-sm text-surface-500">
                Waiting for host to start
              </p>
            </div>
          )}
        </motion.div>
      </div>
    </main>
  );
}
