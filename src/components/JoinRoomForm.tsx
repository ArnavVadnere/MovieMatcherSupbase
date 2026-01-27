'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Loader2 } from 'lucide-react';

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
      setError('Enter a 6-character code');
      setIsLoading(false);
      return;
    }

    try {
      const response = await fetch(`/api/rooms?code=${normalizedCode}`);
      const data = await response.json();

      if (!response.ok || !data.room) {
        setError('Room not found');
        setIsLoading(false);
        return;
      }

      if (data.room.status === 'completed') {
        setError('Session has ended');
        setIsLoading(false);
        return;
      }

      router.push(`/room/${normalizedCode}`);
    } catch {
      setError('Connection error');
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="flex gap-2">
        <input
          type="text"
          value={code}
          onChange={(e) => {
            setCode(e.target.value.toUpperCase());
            setError(null);
          }}
          placeholder="ABC123"
          maxLength={6}
          className="flex-1 rounded-xl border border-surface-300 bg-surface-100 px-4 py-3 font-mono text-sm font-medium uppercase tracking-wider text-surface-900 placeholder:text-surface-400 transition-all duration-200 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-500/20"
        />
        <button
          type="submit"
          disabled={isLoading || code.length !== 6}
          className="flex items-center justify-center rounded-xl bg-surface-200 px-4 text-surface-700 transition-all duration-200 hover:bg-surface-300 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <ArrowRight className="h-4 w-4" />
          )}
        </button>
      </div>
      {error && (
        <p className="mt-2 text-xs text-red-400">{error}</p>
      )}
    </form>
  );
}
