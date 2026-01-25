import { Film } from 'lucide-react';

export default function DashboardLoading() {
  return (
    <main className="min-h-screen">
      {/* Header Skeleton */}
      <header className="border-b border-gray-800 bg-gray-900/50">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-2">
            <Film className="h-6 w-6 text-red-500" />
            <span className="text-xl font-bold">
              Movie<span className="text-red-500">Matcher</span>
            </span>
          </div>
          <div className="flex items-center gap-4">
            <div className="h-8 w-8 animate-pulse rounded-full bg-gray-700" />
            <div className="h-4 w-20 animate-pulse rounded bg-gray-700" />
          </div>
        </div>
      </header>

      {/* Content Skeleton */}
      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="mb-8 h-9 w-40 animate-pulse rounded bg-gray-800" />

        <div className="grid gap-8 md:grid-cols-2">
          {/* Create Room Skeleton */}
          <div className="rounded-2xl bg-gray-900 p-6">
            <div className="mb-4 h-12 w-12 animate-pulse rounded-full bg-gray-800" />
            <div className="mb-2 h-6 w-32 animate-pulse rounded bg-gray-800" />
            <div className="mb-6 h-4 w-full animate-pulse rounded bg-gray-800" />
            <div className="h-12 w-32 animate-pulse rounded-lg bg-gray-800" />
          </div>

          {/* Join Room Skeleton */}
          <div className="rounded-2xl bg-gray-900 p-6">
            <div className="mb-4 h-12 w-12 animate-pulse rounded-full bg-gray-800" />
            <div className="mb-2 h-6 w-32 animate-pulse rounded bg-gray-800" />
            <div className="mb-6 h-4 w-full animate-pulse rounded bg-gray-800" />
            <div className="h-12 w-full animate-pulse rounded-lg bg-gray-800" />
          </div>
        </div>
      </div>
    </main>
  );
}
