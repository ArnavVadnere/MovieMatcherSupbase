'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Film, Check, Loader2 } from 'lucide-react';
import { STREAMING_PLATFORMS } from '@/types';
import { cn } from '@/lib/utils';

export default function CreateRoomPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([]);
  const [matchThreshold, setMatchThreshold] = useState(100);

  const togglePlatform = (platformId: string) => {
    console.log('Toggling platform:', platformId);
    setSelectedPlatforms((prev) => {
      const newState = prev.includes(platformId)
        ? prev.filter((id) => id !== platformId)
        : [...prev, platformId];
      console.log('New selected platforms:', newState);
      return newState;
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
    <main className="min-h-screen px-4 py-8">
      <div className="mx-auto max-w-2xl">
        <Link
          href="/dashboard"
          className="mb-8 inline-flex items-center gap-2 text-gray-400 transition-colors hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to dashboard
        </Link>

        <div className="rounded-2xl bg-gray-900 p-8">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-full bg-red-500/10 p-3 text-red-500">
              <Film className="h-6 w-6" />
            </div>
            <h1 className="text-2xl font-bold">Create a Room</h1>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Streaming Platforms */}
            <div>
              <label className="mb-4 block text-lg font-medium">
                Select Streaming Platforms
                <span className="ml-2 text-sm font-normal text-gray-400">
                  (Movies will be filtered by these)
                </span>
              </label>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {STREAMING_PLATFORMS.map((platform) => (
                  <button
                    key={platform.id}
                    type="button"
                    onClick={() => togglePlatform(platform.id)}
                    className={cn(
                      'flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition-all',
                      selectedPlatforms.includes(platform.id)
                        ? 'border-red-500 bg-red-500/10'
                        : 'border-gray-700 bg-gray-800 hover:border-gray-600'
                    )}
                  >
                    <div className="relative">
                      <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-gray-700 text-xl font-bold">
                        {platform.name.charAt(0)}
                      </div>
                      {selectedPlatforms.includes(platform.id) && (
                        <div className="absolute -right-1 -top-1 rounded-full bg-red-500 p-0.5">
                          <Check className="h-3 w-3" />
                        </div>
                      )}
                    </div>
                    <span className="text-center text-xs">{platform.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Match Threshold */}
            <div>
              <label className="mb-4 block text-lg font-medium">
                Match Threshold
                <span className="ml-2 text-sm font-normal text-gray-400">
                  Percentage of group that must like a movie
                </span>
              </label>
              <div className="space-y-4">
                <input
                  type="range"
                  min="50"
                  max="100"
                  step="10"
                  value={matchThreshold}
                  onChange={(e) => setMatchThreshold(parseInt(e.target.value))}
                  className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-gray-700 accent-red-500"
                />
                <div className="flex justify-between text-sm text-gray-400">
                  <span>50% (Majority)</span>
                  <span className="font-medium text-white">{matchThreshold}%</span>
                  <span>100% (Everyone)</span>
                </div>
              </div>
            </div>

            {error && (
              <div className="rounded-lg bg-red-500/10 p-4 text-sm text-red-500">{error}</div>
            )}

            <button
              type="submit"
              disabled={isLoading || selectedPlatforms.length === 0}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-red-500 px-6 py-4 text-lg font-medium transition-colors hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Creating room...
                </>
              ) : (
                'Create Room'
              )}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
