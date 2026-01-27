'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowLeft, Check, Loader2 } from 'lucide-react';
import { STREAMING_PLATFORMS } from '@/types';
import { cn } from '@/lib/utils';

export default function CreateRoomPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([]);
  const [matchThreshold, setMatchThreshold] = useState(100);

  const togglePlatform = (platformId: string) => {
    setSelectedPlatforms((prev) => {
      return prev.includes(platformId)
        ? prev.filter((id) => id !== platformId)
        : [...prev, platformId];
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    if (selectedPlatforms.length === 0) {
      setError('Please select at least one streaming platform');
      setIsLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/rooms', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          streaming_platforms: selectedPlatforms,
          match_threshold: matchThreshold,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create room');
      }

      router.push(`/room/${data.room.code}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create room');
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-premium">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-surface-200/50 bg-surface-0/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-6 py-4">
          <Link
            href="/dashboard"
            className="flex items-center gap-2 text-sm text-surface-500 transition-colors hover:text-surface-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </Link>
          <span className="text-sm font-medium text-surface-500">New session</span>
          <div className="w-12" />
        </div>
      </header>

      <div className="mx-auto max-w-2xl px-6 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Title */}
          <div className="mb-8">
            <h1 className="mb-2 text-2xl font-semibold tracking-tight text-surface-900">
              Create a session
            </h1>
            <p className="text-sm text-surface-500">
              Choose your streaming platforms and preferences
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-10">
            {/* Streaming Platforms */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.5 }}
            >
              <label className="mb-4 block">
                <span className="text-sm font-medium text-surface-900">
                  Streaming platforms
                </span>
                <span className="ml-2 text-xs text-surface-400">
                  Select where you can watch
                </span>
              </label>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {STREAMING_PLATFORMS.map((platform, index) => (
                  <motion.button
                    key={platform.id}
                    type="button"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.1 + index * 0.03 }}
                    onClick={() => togglePlatform(platform.id)}
                    className={cn(
                      'group relative flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition-all duration-200',
                      selectedPlatforms.includes(platform.id)
                        ? 'border-accent-500 bg-accent-500/5'
                        : 'border-surface-200 bg-surface-50 hover:border-surface-300 hover:bg-surface-100'
                    )}
                  >
                    <div className="relative">
                      <div
                        className={cn(
                          'flex h-12 w-12 items-center justify-center rounded-xl text-lg font-semibold transition-colors',
                          selectedPlatforms.includes(platform.id)
                            ? 'bg-accent-500/10 text-accent-600'
                            : 'bg-surface-200 text-surface-600 group-hover:bg-surface-300'
                        )}
                      >
                        {platform.name.charAt(0)}
                      </div>
                      {selectedPlatforms.includes(platform.id) && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="absolute -right-1 -top-1 rounded-full bg-accent-500 p-0.5"
                        >
                          <Check className="h-3 w-3 text-white" />
                        </motion.div>
                      )}
                    </div>
                    <span
                      className={cn(
                        'text-center text-xs transition-colors',
                        selectedPlatforms.includes(platform.id)
                          ? 'text-accent-600'
                          : 'text-surface-600'
                      )}
                    >
                      {platform.name}
                    </span>
                  </motion.button>
                ))}
              </div>
            </motion.div>

            {/* Match Threshold */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.5 }}
            >
              <label className="mb-4 block">
                <span className="text-sm font-medium text-surface-900">
                  Match threshold
                </span>
                <span className="ml-2 text-xs text-surface-400">
                  How many people need to agree
                </span>
              </label>
              <div className="rounded-xl border border-surface-200 bg-surface-50 p-5">
                <input
                  type="range"
                  min="50"
                  max="100"
                  step="10"
                  value={matchThreshold}
                  onChange={(e) => setMatchThreshold(parseInt(e.target.value))}
                  className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-surface-300 accent-accent-500
                    [&::-webkit-slider-thumb]:h-4
                    [&::-webkit-slider-thumb]:w-4
                    [&::-webkit-slider-thumb]:appearance-none
                    [&::-webkit-slider-thumb]:rounded-full
                    [&::-webkit-slider-thumb]:bg-accent-500
                    [&::-webkit-slider-thumb]:shadow-md
                    [&::-webkit-slider-thumb]:transition-transform
                    [&::-webkit-slider-thumb]:hover:scale-110"
                />
                <div className="mt-4 flex justify-between text-xs">
                  <span className="text-surface-400">50% Majority</span>
                  <span className="font-medium text-accent-500">{matchThreshold}%</span>
                  <span className="text-surface-400">100% Everyone</span>
                </div>
              </div>
            </motion.div>

            {/* Error */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-xl bg-red-50 p-4 text-sm text-red-600"
              >
                {error}
              </motion.div>
            )}

            {/* Submit */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.5 }}
            >
              <button
                type="submit"
                disabled={isLoading || selectedPlatforms.length === 0}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent-500 py-4 text-sm font-medium text-white transition-all duration-200 hover:bg-accent-400 hover:shadow-glow disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:shadow-none"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Creating session...
                  </>
                ) : (
                  'Create session'
                )}
              </button>
              {selectedPlatforms.length === 0 && (
                <p className="mt-3 text-center text-xs text-surface-400">
                  Select at least one platform to continue
                </p>
              )}
            </motion.div>
          </form>
        </motion.div>
      </div>
    </main>
  );
}
