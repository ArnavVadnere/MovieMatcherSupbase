'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight } from 'lucide-react';

export default function JoinRoomForm() {
  const [code, setCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    const normalizedCode = code.toUpperCase().trim();

    if (normalizedCode.length !== 6) {
      setError('Room code must be 6 characters');
      setIsLoading(false);
      return;
    }

    // Verify room exists before navigating
    try {
      const response = await fetch(`/api/rooms?code=${normalizedCode}`);
      const data = await response.json();

      if (!response.ok || !data.room) {
        setError('Room not found');
        setIsLoading(false);
        return;
      }

      if (data.room.status === 'completed') {
        setError('This room has ended');
        setIsLoading(false);
        return;
      }

      router.push(`/room/${normalizedCode}`);
    } catch {
      setError('Failed to verify room');
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <div className="flex gap-2">
        <input
          type="text"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          placeholder="Enter room code"
          maxLength={6}
          className="flex-1 rounded-lg bg-gray-800 px-4 py-3 font-mono text-lg uppercase tracking-widest placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-green-500"
        />
        <button
          type="submit"
          disabled={isLoading || code.length !== 6}
          className="rounded-lg bg-green-500 px-6 py-3 font-medium transition-colors hover:bg-green-600 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isLoading ? (
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
          ) : (
            <ArrowRight className="h-5 w-5" />
          )}
        </button>
      </div>
      {error && <p className="text-sm text-red-500">{error}</p>}
    </form>
  );
}
