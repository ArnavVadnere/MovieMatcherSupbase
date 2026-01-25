import Link from 'next/link';
import { Film, Home } from 'lucide-react';

export default function RoomNotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4">
      <div className="text-center">
        <div className="mb-6 flex justify-center">
          <Film className="h-16 w-16 text-gray-600" />
        </div>
        <h1 className="mb-2 text-4xl font-bold">Room Not Found</h1>
        <p className="mb-8 text-gray-400">
          The room you&apos;re looking for doesn&apos;t exist or has been closed.
        </p>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 rounded-lg bg-red-500 px-6 py-3 font-medium transition-colors hover:bg-red-600"
        >
          <Home className="h-5 w-5" />
          Back to Dashboard
        </Link>
      </div>
    </main>
  );
}
