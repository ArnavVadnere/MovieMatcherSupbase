'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Copy, Check, Users, Play, LogOut, Film, Crown } from 'lucide-react';
import type { Room, RoomMember, User } from '@/types';
import { STREAMING_PLATFORMS } from '@/types';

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

export default function RoomLobby({
  room,
  currentUser,
  isHost,
  onStart,
  onLeave,
}: RoomLobbyProps) {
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

  const selectedPlatforms = STREAMING_PLATFORMS.filter((p) =>
    room.streaming_platforms.includes(p.id)
  );

  return (
    <main className="min-h-screen px-4 py-8">
      <div className="mx-auto max-w-2xl">
        <Link
          href="/dashboard"
          className="mb-8 inline-flex items-center gap-2 text-gray-400 transition-colors hover:text-white"
        >
          <LogOut className="h-4 w-4" />
          Leave room
        </Link>

        <div className="rounded-2xl bg-gray-900 p-8">
          {/* Room Code */}
          <div className="mb-8 text-center">
            <p className="mb-2 text-sm text-gray-400">Room Code</p>
            <div className="flex items-center justify-center gap-4">
              <span className="font-mono text-4xl font-bold tracking-widest">{room.code}</span>
              <button
                onClick={copyCode}
                className="rounded-lg bg-gray-800 p-3 transition-colors hover:bg-gray-700"
                title="Copy code"
              >
                {copied ? (
                  <Check className="h-5 w-5 text-green-500" />
                ) : (
                  <Copy className="h-5 w-5" />
                )}
              </button>
            </div>
            <p className="mt-2 text-sm text-gray-500">Share this code with your friends</p>
          </div>

          {/* Streaming Platforms */}
          <div className="mb-8">
            <p className="mb-3 text-sm text-gray-400">Streaming Platforms</p>
            <div className="flex flex-wrap gap-2">
              {selectedPlatforms.map((platform) => (
                <span
                  key={platform.id}
                  className="rounded-full bg-gray-800 px-3 py-1 text-sm"
                >
                  {platform.name}
                </span>
              ))}
            </div>
          </div>

          {/* Match Threshold */}
          <div className="mb-8">
            <p className="mb-1 text-sm text-gray-400">Match Threshold</p>
            <p className="text-lg font-medium">
              {room.match_threshold}% of group must like a movie
            </p>
          </div>

          {/* Members */}
          <div className="mb-8">
            <div className="mb-3 flex items-center gap-2 text-sm text-gray-400">
              <Users className="h-4 w-4" />
              <span>Members ({room.members.length})</span>
            </div>
            <div className="space-y-3">
              {room.members.map((member) => (
                <div
                  key={member.id}
                  className="flex items-center gap-3 rounded-lg bg-gray-800 p-3"
                >
                  {member.user.avatar_url ? (
                    <img
                      src={member.user.avatar_url}
                      alt={member.user.display_name || 'User'}
                      className="h-10 w-10 rounded-full"
                    />
                  ) : (
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-700 text-lg font-medium">
                      {(member.user.display_name || 'U').charAt(0)}
                    </div>
                  )}
                  <div className="flex-1">
                    <p className="font-medium">{member.user.display_name || 'User'}</p>
                    {member.user_id === room.host_id && (
                      <p className="flex items-center gap-1 text-xs text-yellow-500">
                        <Crown className="h-3 w-3" />
                        Host
                      </p>
                    )}
                  </div>
                  {member.user_id === currentUser.id && (
                    <span className="text-xs text-gray-500">You</span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Waiting Animation */}
          {!isHost && (
            <div className="mb-8 text-center">
              <div className="mb-3 flex justify-center">
                <Film className="h-12 w-12 animate-pulse text-red-500" />
              </div>
              <p className="text-gray-400">Waiting for host to start the session...</p>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-4">
            <button
              onClick={onLeave}
              className="flex-1 rounded-lg bg-gray-800 px-6 py-3 font-medium transition-colors hover:bg-gray-700"
            >
              Leave Room
            </button>
            {isHost && (
              <div className="flex flex-1 flex-col gap-2">
                <button
                  onClick={handleStart}
                  disabled={room.members.length < 2 || isStarting}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-red-500 px-6 py-3 font-medium transition-colors hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isStarting ? (
                    <>
                      <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      Starting...
                    </>
                  ) : (
                    <>
                      <Play className="h-5 w-5" />
                      Start Swiping
                    </>
                  )}
                </button>
                {room.members.length < 2 && (
                  <p className="text-center text-sm text-yellow-500">
                    Need at least 2 members to start
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
