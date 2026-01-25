import { Film } from 'lucide-react';

export default function Loading() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="text-center">
        <Film className="mx-auto mb-4 h-12 w-12 animate-pulse text-red-500" />
        <p className="text-gray-400">Loading...</p>
      </div>
    </div>
  );
}
